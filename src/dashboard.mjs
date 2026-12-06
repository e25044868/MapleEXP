// Read-only, administrator-only aggregate snapshot. No visitor tracking.
export async function dashboard(db, now) {
  const start = Math.floor((now + 28800) / 86400) * 86400 - 28800 - 13 * 86400;
  const queries = [
    db.prepare('SELECT COUNT(*) AS total, COUNT(CASE WHEN created>=? THEN 1 END) AS recent FROM accounts').bind(now-7*86400),
    db.prepare("SELECT COUNT(*) AS total, COUNT(CASE WHEN kind='party' THEN 1 END) AS parties, COUNT(CASE WHEN kind='trial' THEN 1 END) AS trials FROM saved_records"),
    db.prepare("SELECT COUNT(*) AS total, COUNT(CASE WHEN published=1 THEN 1 END) AS public, COUNT(CASE WHEN published=0 THEN 1 END) AS hidden, COUNT(CASE WHEN status IN ('待確認','處理中') THEN 1 END) AS pending, COUNT(CASE WHEN reply<>'' THEN 1 END) AS replied FROM feedback"),
    db.prepare('SELECT COUNT(*) AS total FROM events'),
    db.prepare('SELECT COUNT(*) AS total FROM account_sessions WHERE expires>?').bind(now),
    db.prepare("SELECT date(created+28800,'unixepoch') AS day, COUNT(*) AS n FROM accounts WHERE created>=? GROUP BY day ORDER BY day").bind(start),
    db.prepare("SELECT date(ts+28800,'unixepoch') AS day, COUNT(*) AS n FROM feedback WHERE ts>=? GROUP BY day ORDER BY day").bind(start)
  ];
  const results=await Promise.all(queries.map(q=>q.all()));
  const [accounts,records,feedback,legacy,sessions]=results.slice(0,5).map(x=>x.results[0]);
  const a=new Map(results[5].results.map(x=>[x.day,x.n])), f=new Map(results[6].results.map(x=>[x.day,x.n]));
  const days=Array.from({length:14},(_,i)=>{const day=new Date((start+28800+i*86400)*1000).toISOString().slice(0,10);return {day,accounts:a.get(day)||0,feedback:f.get(day)||0}});
  const size=results.map(x=>x.meta?.size_after).filter(x=>Number.isSafeInteger(x)&&x>0).at(-1)??null;
  return {asOf:now,timezone:'Asia/Taipei',accounts,records,feedback,legacy:legacy.total,sessions:sessions.total,days,databaseBytes:size};
}
