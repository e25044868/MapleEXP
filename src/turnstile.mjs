const endpoint='https://challenges.cloudflare.com/turnstile/v0/siteverify';
export function turnstileConfig(env){const sitekey=env.TURNSTILE_SITE_KEY,secret=env.TURNSTILE_SECRET_KEY;return typeof sitekey==='string'&&sitekey.trim()&&typeof secret==='string'&&secret.trim()?{ready:true,sitekey}:{ready:false};}
export async function verifyTurnstile(env,req,token,action){
  if(!turnstileConfig(env).ready)return {ok:false,status:503,error:'人機驗證尚未設定'};
  if(typeof token!=='string'||!token.trim()||token.length>2048)return {ok:false,status:400,error:'請完成人機驗證'};
  const hostname=env.TURNSTILE_HOSTNAME||'mapleexp.code-eng-541.workers.dev';
  if(new URL(req.url).hostname!==hostname)return {ok:false,status:403,error:'驗證網站不符'};
  try{const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({secret:env.TURNSTILE_SECRET_KEY,response:token}),redirect:'error',signal:AbortSignal.timeout(8000)});
    if(!r.ok)throw Error('siteverify');const d=await r.json();const ts=Date.parse(d.challenge_ts);if(d.success!==true||d.hostname!==hostname||d.action!==action||!Number.isFinite(ts)||Date.now()-ts>300000||ts-Date.now()>30000)return {ok:false,status:403,error:'人機驗證未通過，請重試'};
    return {ok:true};
  }catch{return {ok:false,status:503,error:'人機驗證暫時無法使用，請稍後重試'}}
}
