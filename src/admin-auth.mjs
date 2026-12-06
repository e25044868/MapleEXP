const enc = new TextEncoder();
const decoder = new TextDecoder('utf-8', {fatal:true});
const now = () => Math.floor(Date.now()/1000);
let cache = null;
const fail = code => ({ok:false,code});
function decode(s) {
  if (typeof s !== 'string' || !/^[A-Za-z0-9_-]+$/.test(s) || s.length % 4 === 1) throw new Error('invalid encoding');
  const bytes = Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(s.length/4)*4,'=')), c=>c.charCodeAt(0));
  const canonical = btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  if (canonical!==s) throw new Error('noncanonical encoding');
  return bytes;
}
const clean = v => typeof v === 'string' ? v.trim() : '';
const obj = v => !!v && typeof v==='object' && !Array.isArray(v);
async function getKeys(issuer) {
  const controller = new AbortController();
  const timer = setTimeout(()=>controller.abort(),5000);
  try {
    const r = await fetch(issuer+'/cdn-cgi/access/certs',{redirect:'error',signal:controller.signal});
    if (!r.ok) return fail('JWKS_HTTP');
    const data = await r.json();
    if (!obj(data)||!Array.isArray(data.keys)||!data.keys.length||data.keys.length>100) return fail('JWKS_FORMAT');
    return {ok:true,keys:data.keys};
  } catch { return fail(controller.signal.aborted?'JWKS_TIMEOUT':'JWKS_FETCH'); }
  finally { clearTimeout(timer); }
}
export async function verifyAdmin(req,env) {
  let stage='VERIFY_INTERNAL';
  try {
    const domain=clean(env.ACCESS_TEAM_DOMAIN), aud=clean(env.ACCESS_AUD), email=clean(env.ADMIN_EMAIL).toLowerCase();
    if (!domain||!aud||!email) return fail('CONFIG_MISSING');
    if (!/^[a-z0-9-]+\.cloudflareaccess\.com$/.test(domain)||aud.length>256||!/^\S+@\S+\.\S+$/.test(email)) return fail('CONFIG_FORMAT');
    const issuer='https://'+domain;
    const token=req.headers.get('Cf-Access-Jwt-Assertion');
    if (!token) return fail('JWT_MISSING');
    if (token.length>16000) return fail('JWT_FORMAT');
    const parts=token.split('.');
    if (parts.length!==3) return fail('JWT_FORMAT');
    const [h,p,s]=parts;
    stage='JWT_FORMAT';
    const header=JSON.parse(decoder.decode(decode(h))),claims=JSON.parse(decoder.decode(decode(p))),sig=decode(s);
    if (!obj(header)||!obj(claims)||typeof header.kid!=='string'||!header.kid||header.kid.length>256||header.crit!==undefined) return fail('JWT_FORMAT');
    if (header.alg!=='RS256') return fail('JWT_ALGORITHM');
    if (claims.iss!==issuer) return fail('ISSUER_MISMATCH');
    if (!Array.isArray(claims.aud)||!claims.aud.every(x=>typeof x==='string')||!claims.aud.includes(aud)) return fail('AUD_MISMATCH');
    if (!Number.isFinite(claims.exp)||claims.exp<=now()) return fail('TOKEN_EXPIRED');
    if (claims.nbf!==undefined&&(!Number.isFinite(claims.nbf)||claims.nbf>now())) return fail('TOKEN_NOT_YET_VALID');
    if (typeof claims.email!=='string'||claims.email.toLowerCase()!==email) return fail('EMAIL_MISMATCH');
    if (claims.type!==undefined&&claims.type!=='app') return fail('TOKEN_TYPE');
    stage='JWKS_FETCH';
    if (!cache||cache.issuer!==issuer||cache.until<=now()||!cache.keys.some(k=>obj(k)&&k.kid===header.kid)) {
      const result=await getKeys(issuer);
      if (!result.ok) return result;
      cache={issuer,until:now()+300,keys:result.keys};
    }
    const candidates=cache.keys.filter(k=>obj(k)&&k.kid===header.kid&&k.kty==='RSA'&&(k.alg===undefined||k.alg==='RS256')&&(k.use===undefined||k.use==='sig'));
    if(candidates.length!==1) return fail('JWKS_KEY');
    stage='KEY_IMPORT';
    const key=await crypto.subtle.importKey('jwk',candidates[0],{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
    stage='SIGNATURE_INVALID';
    if (!await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,sig,enc.encode(h+'.'+p))) return fail('SIGNATURE_INVALID');
    if (claims.exp<=now()) return fail('TOKEN_EXPIRED');
    return {ok:true};
  } catch { return fail(stage); }
}
export function adminDenied(path,result) {
  const reference=crypto.randomUUID();
  // Never log JWT, request headers, email, IP, URLs, claims, or secrets.
  console.warn(JSON.stringify({event:'admin_auth_denied',reference,code:result.code}));
  const headers={'Cache-Control':'no-store, private','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'};
  if (path.startsWith('/api/')) return new Response(JSON.stringify({error:'管理者驗證未完成',reference}),{status:403,headers:{...headers,'Content-Type':'application/json; charset=utf-8'}});
  return new Response(`<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>MapleEXP 管理員驗證</title><style>body{background:#101c2c;color:#dbe8f3;font:16px system-ui,sans-serif;margin:0;padding:24px}main{max-width:540px;margin:12vh auto;padding:28px;background:#17283b;border:1px solid #344b62;border-radius:12px}h1{color:#e8c477;font-size:24px}a{display:block;padding:12px;margin:12px 0;border:1px solid #4c778c;border-radius:6px;color:#9ef5e6;text-decoration:none}small{color:#aabacc;overflow-wrap:anywhere}</style></head><body><main><h1>MapleEXP 管理員驗證</h1><p>目前無法確認管理員身分。請先登出 Access，再重新開啟管理後台。若仍失敗，請使用診斷編號查詢 Worker 即時日誌。</p><a href="/cdn-cgi/access/logout">1. 登出 Cloudflare Access</a><a href="/admin/">2. 重新開啟管理後台</a><a href="/">返回 MapleEXP</a><small>診斷編號：${reference}</small></main></body></html>`,{status:403,headers:{...headers,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"}});
}
