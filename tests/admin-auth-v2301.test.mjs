import assert from 'node:assert/strict';
import {verifyAdmin} from '../src/admin-auth.mjs';
import worker from '../src/worker.mjs';
const env={ACCESS_TEAM_DOMAIN:' test-team.cloudflareaccess.com ',ACCESS_AUD:' test-audience ',ADMIN_EMAIL:' OWNER@example.test ',ASSETS:{fetch:()=>new Response('protected asset')},DB:{prepare(){throw Error('unexpected query')}}};
const issuer='https://test-team.cloudflareaccess.com';
const keys=await crypto.subtle.generateKey({name:'RSASSA-PKCS1-v1_5',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['sign','verify']);
const jwk=await crypto.subtle.exportKey('jwk',keys.publicKey);jwk.kid='key1';
const b64=x=>Buffer.from(x).toString('base64url');
const token=async (claims={},header={})=>{const h=b64(JSON.stringify({alg:'RS256',kid:jwk.kid,...header})),p=b64(JSON.stringify({iss:issuer,aud:['test-audience'],exp:Math.floor(Date.now()/1000)+300,email:'owner@example.test',type:'app',...claims}));return h+'.'+p+'.'+b64(await crypto.subtle.sign('RSASSA-PKCS1-v1_5',keys.privateKey,new TextEncoder().encode(h+'.'+p)))};
const req=(jwt,path='/admin/')=>new Request('https://maple.test'+path,{headers:jwt?{'Cf-Access-Jwt-Assertion':jwt}:{}});
let mode='good',requests=0;
globalThis.fetch=async(url,init)=>{requests++;assert.equal(url,issuer+'/cdn-cgi/access/certs');assert.equal(init.redirect,'error');assert.ok(init.signal instanceof AbortSignal);if(mode==='http')return new Response('',{status:503});if(mode==='format')return Response.json({keys:[]});if(mode==='fetch')throw Error('private mock error');if(mode==='timeout')return new Promise((resolve,reject)=>init.signal.addEventListener('abort',()=>reject(new Error('abort')),{once:true}));return Response.json({keys:[jwk]})};
const check=async(jwt,code,e=env)=>assert.deepEqual(await verifyAdmin(req(jwt),e),{ok:false,code});
const good=await token();
await check(null,'CONFIG_MISSING',{});await check(null,'JWT_MISSING');await check('invalid','JWT_FORMAT');await check(good,'CONFIG_FORMAT',{...env,ACCESS_TEAM_DOMAIN:'https://invalid.test'});
await check(await token({}, {alg:'none'}),'JWT_ALGORITHM');await check(await token({iss:'https://other.cloudflareaccess.com'}),'ISSUER_MISMATCH');await check(await token({aud:['wrong']}),'AUD_MISMATCH');await check(await token({email:'other@example.test'}),'EMAIL_MISMATCH');await check(await token({exp:1}),'TOKEN_EXPIRED');await check(await token({nbf:Math.floor(Date.now()/1000)+100}),'TOKEN_NOT_YET_VALID');await check(await token({type:'meta'}),'TOKEN_TYPE');
assert.equal(requests,0);
for(const [m,code] of [['http','JWKS_HTTP'],['format','JWKS_FORMAT'],['fetch','JWKS_FETCH'],['timeout','JWKS_TIMEOUT']]){mode=m;await check(good,code)}
mode='good';assert.deepEqual(await verifyAdmin(req(good),env),{ok:true});const n=requests;assert.deepEqual(await verifyAdmin(req(good),env),{ok:true});assert.equal(requests,n);
const [h,p,s]=good.split('.');const altered=(s[0]==='A'?'B':'A')+s.slice(1);await check(h+'.'+p+'.'+altered,'SIGNATURE_INVALID');await check(await token({}, {kid:'missing'}),'JWKS_KEY');
assert.equal((await worker.fetch(req(good),env)).status,200);assert.equal((await worker.fetch(req(good,'/api/admin/identity'),env)).status,200);
const logs=[],original=console.warn;console.warn=x=>logs.push(x);
try{const page=await worker.fetch(req(null),env);assert.equal(page.status,403);assert.match(page.headers.get('content-type'),/text\/html/);assert.match(page.headers.get('cache-control'),/no-store/);assert.match(page.headers.get('content-security-policy'),/frame-ancestors 'none'/);const html=await page.text();assert.match(html,/\/cdn-cgi\/access\/logout/);assert.match(html,/href="\/admin\/"/);assert.doesNotMatch(html,/JWT_MISSING|owner@example|test-audience/);const response=await worker.fetch(req(null,'/api/admin/identity'),env);assert.equal(response.status,403);const data=await response.json();assert.equal(data.error,'管理者驗證未完成');assert.match(data.reference,/^[a-f0-9-]{36}$/);assert.equal(JSON.parse(logs[1]).reference,data.reference);for(const log of logs){const x=JSON.parse(log);assert.deepEqual(Object.keys(x).sort(),['code','event','reference']);assert.equal(x.code,'JWT_MISSING');assert.doesNotMatch(log,/owner@example|test-audience|private mock error/)} }finally{console.warn=original}
console.log('PASS admin config/claims, JWKS HTTP/format/fetch/timeout/cache, signature, protected HTML/API, diagnostic redaction and correlation');
