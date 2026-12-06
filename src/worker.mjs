import {listFeedback,listAccounts,batchFeedback} from './console.mjs';
import {verifyAdmin,adminDenied} from './admin-auth.mjs';
import {preview,cleanup} from './governance.mjs';
import {turnstileConfig,verifyTurnstile} from './turnstile.mjs';
import {analytics} from './analytics.mjs';
import {dashboard} from './dashboard.mjs';
import {accounts} from './accounts.mjs';
const categories=['公式問題','怪物資料','OCR 問題','程式錯誤','功能建議','其他'];
const statuses=['待確認','處理中','已規劃','已修正','不採用'];
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const enc=new TextEncoder();
const json=(x,status=200)=>new Response(JSON.stringify(x),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const err=(s,n)=>json({error:s},n);
const now=()=>Math.floor(Date.now()/1000);
const str=(x,n)=>typeof x==='string'&&x.length<=n?x.trim():null;
const integer=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
async function hmac(secret,value){const key=await crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);return Array.from(new Uint8Array(await crypto.subtle.sign('HMAC',key,enc.encode(value))),v=>v.toString(16).padStart(2,'0')).join('')}
class InvalidBody extends Error {}
async function body(req){if(req.headers.get('content-type')?.split(';')[0].trim().toLowerCase()!=='application/json')throw new InvalidBody('body');const reader=req.body?.getReader();if(!reader)throw new InvalidBody('body');let length=0,parts=[];for(;;){const {value,done}=await reader.read();if(done)break;length+=value.length;if(length>8192){await reader.cancel();throw new InvalidBody('body')}parts.push(value)}const bytes=new Uint8Array(length);let i=0;for(const p of parts){bytes.set(p,i);i+=p.length}let d;try{d=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))}catch{throw new InvalidBody('body')}if(!d||typeof d!=='object'||Array.isArray(d))throw new InvalidBody('body');return d}
async function limit(env,req,kind,max){if(!env.LOG_HMAC_SECRET)return false;const t=now(),day=Math.floor(t/86400),ip=req.headers.get('CF-Connecting-IP')||'unknown';const bucket=await hmac(env.LOG_HMAC_SECRET,`quota:${day}:${kind}:${ip}`);return !!await env.DB.prepare('INSERT INTO quota(bucket,n,expires) VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET n=n+1 WHERE n<? RETURNING n').bind(bucket,(day+2)*86400,max).first()}
function snapshot(d){if(!d||typeof d!=='object')return {};return {monster:typeof d.monster==='string'&&/^[\w-]{1,40}$/.test(d.monster)?d.monster:null,levels:Array.isArray(d.levels)?d.levels.filter(v=>integer(v,1,300)).slice(0,6):[],coupons:Array.isArray(d.coupons)?d.coupons.filter(v=>[0,.5,1].includes(v)).slice(0,6):[],weighted:d.weighted===true,hs:integer(d.hs,0,1000)?d.hs:null,pass:integer(d.pass,0,1000)?d.pass:null}}
export default {async fetch(req,env){try{const u=new URL(req.url),p=u.pathname,method=req.method;const isAdmin=p==='/admin'||p.startsWith('/admin/')||(p==='/api/admin'||p.startsWith('/api/admin/'));if(isAdmin){const auth=await verifyAdmin(req,env);if(!auth.ok)return adminDenied(p,auth);}if(p==='/admin'||p.startsWith('/admin/')){const r=await env.ASSETS.fetch(req);const headers=new Headers(r.headers);headers.set('Cache-Control','no-store, private');headers.set('X-Frame-Options','DENY');headers.set('X-Content-Type-Options','nosniff');return new Response(r.body,{status:r.status,statusText:r.statusText,headers})}if(!p.startsWith('/api/'))return env.ASSETS.fetch(req);if(!env.DB)return err('服務尚未設定',503);if(method==='POST'&&req.headers.get('Origin')!==u.origin)return err('來源不符',403);
if(p==='/api/turnstile'&&method==='GET')return json(turnstileConfig(env));
if(p.startsWith('/api/account/'))return await accounts(req,env,body);
if(p==='/api/status'&&method==='GET')return json({ready:!!env.LOG_HMAC_SECRET,version:'2.33'});
if(p==='/api/feedback'&&method==='GET')return json(await listFeedback(env.DB,u.searchParams,false));
if(p==='/api/admin/governance'&&method==='GET')return json(await preview(env.DB,now()));
if(p==='/api/admin/governance'&&method==='POST'){const result=await cleanup(env.DB,now(),await body(req));return result?json(result):err('清理條件不符',400)}
if(p==='/api/admin/analytics'&&method==='GET')return json(await analytics(env));
if(p==='/api/admin/dashboard'&&method==='GET')return json(await dashboard(env.DB,now()));
if(p==='/api/admin/identity'&&method==='GET')return json({admin:true,name:'CodeEng541'});
if(p==='/api/admin/feedback'&&method==='GET')return json(await listFeedback(env.DB,u.searchParams,true));
if(p==='/api/admin/accounts'&&method==='GET')return json(await listAccounts(env.DB,u.searchParams));
if(p==='/api/admin/feedback-batch'&&method==='POST'){const r=await batchFeedback(env.DB,await body(req));return r?json(r):err('欄位不符',400)}
if(p==='/api/admin/delete'&&method==='POST'){const d=await body(req);if(typeof d.id!=='string'||!uuid.test(d.id))return err('欄位不符',400);const r=await env.DB.prepare('DELETE FROM feedback WHERE id=?').bind(d.id).run();return (r.meta?.changes??r.changes)===0?err('留言不存在',404):json({ok:true})}
if(p==='/api/admin/list'&&method==='GET'){const [f,e]=await Promise.all([env.DB.prepare('SELECT * FROM feedback ORDER BY ts DESC LIMIT 100').all(),env.DB.prepare('SELECT kind,COUNT(*) AS count FROM events WHERE ts>=? GROUP BY kind').bind(now()-30*86400).all()]);return json({posts:f.results,stats:e.results})}
if(p==='/api/admin/events'&&method==='GET'){return json({events:(await env.DB.prepare('SELECT * FROM events ORDER BY id DESC LIMIT 500').all()).results})}
if(p==='/api/admin/update'&&method==='POST'){const d=await body(req);if(!uuid.test(d.id)||!statuses.includes(d.status)||typeof d.published!=='boolean'||str(d.reply,2000)===null)return err('欄位不符',400);await env.DB.prepare('UPDATE feedback SET status=?,published=?,reply=? WHERE id=?').bind(d.status,Number(d.published),d.reply.trim(),d.id).run();return json({ok:true})}
if(p==='/api/feedback'&&method==='POST'){const d=await body(req);const title=str(d.title,100),message=str(d.body,2000),nickname=str(d.nickname,30);if(d.consent!==true||!categories.includes(d.category)||!title||!message||nickname===null)return err('請確認欄位與公開同意',400);const check=await verifyTurnstile(env,req,d.turnstileToken,'feedback');if(!check.ok)return err(check.error,check.status);if(!await limit(env,req,'feedback',5))return err('留言額度已滿或尚未設定',429);const id=crypto.randomUUID();await env.DB.prepare('INSERT INTO feedback(id,ts,category,nickname,title,body,snapshot,published) VALUES(?,?,?,?,?,?,?,1)').bind(id,now(),d.category,nickname||'匿名玩家',title,message,JSON.stringify(snapshot(d.snapshot))).run();return json({id,pending:false},201)}
if(p==='/api/events')return err('個人操作紀錄已停用',410);
if(p==='/api/delete-my-logs')return err('請聯繫管理者處理舊版紀錄',410);
return err('找不到服務',404)}catch(e){return e instanceof InvalidBody?err('資料格式錯誤或超過大小限制',400):err('服務暫時無法使用',503)}},async scheduled(){/* Existing cron is intentionally a no-op. */}};
