import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {performance} from 'node:perf_hooks';
import {listAccounts,listFeedback} from '../src/console.mjs';
const db=new DatabaseSync(':memory:');
const migration=n=>db.exec(readFileSync(new URL('../migrations/'+n,import.meta.url),'utf8'));
migration('0001_feedback.sql');migration('0002_accounts.sql');
const insert=db.prepare('INSERT INTO feedback(id,ts,category,nickname,title,body,snapshot,published) VALUES(?,?,?,?,?,?,?,?)');
const acct=db.prepare('INSERT INTO accounts VALUES(?,?,?,?,?,?,?)');
db.exec('BEGIN');for(let i=0;i<20000;i++){const id=String(i).padStart(8,'0');insert.run(id,Math.floor(i/3),'其他','player','title '+i,'body','{}',i%2);acct.run(id,'player'+i,'salt','verifier','recovery',Math.floor(i/3),1)}db.exec('COMMIT');
const queries=[['admin','SELECT id,ts,title FROM feedback ORDER BY ts DESC,id DESC LIMIT 21'],['public','SELECT id,ts,title FROM feedback WHERE published=1 ORDER BY ts DESC,id DESC LIMIT 21'],['accounts','SELECT username,created FROM accounts ORDER BY created DESC,id DESC LIMIT 21']];
function measure(q){const stmt=db.prepare(q);for(let i=0;i<10;i++)stmt.all();const times=[];for(let i=0;i<101;i++){const t=performance.now();stmt.all();times.push(performance.now()-t)}times.sort((a,b)=>a-b);return {medianMs:+times[50].toFixed(4),plan:db.prepare('EXPLAIN QUERY PLAN '+q).all().map(x=>x.detail),rows:stmt.all()}}
const before=queries.map(([n,q])=>measure(q));migration('0003_performance.sql');migration('0003_performance.sql');const after=queries.map(([n,q])=>measure(q));for(let i=0;i<queries.length;i++){assert.deepEqual(after[i].rows,before[i].rows);assert.ok(!after[i].plan.some(x=>x.includes('TEMP B-TREE')));console.log(JSON.stringify({query:queries[i][0],beforeMs:before[i].medianMs,afterMs:after[i].medianMs,beforePlan:before[i].plan,afterPlan:after[i].plan}))}
const DB={prepare(s){let args=[];return {bind(...v){args=v;return this},async all(){return {results:db.prepare(s).all(...args)}}}}};
assert.equal((await listAccounts(DB,new URLSearchParams())).accounts.length,20);assert.equal((await listAccounts(DB,new URLSearchParams('q=player19999'))).accounts.length,1);assert.equal((await listFeedback(DB,new URLSearchParams(),false)).posts.length,20);assert.equal(db.prepare('SELECT count(*) n FROM feedback').get().n,20000);assert.equal(db.prepare('SELECT count(*) n FROM accounts').get().n,20000);console.log('PASS additive idempotent indexes, result parity, pagination, search, data preservation');
