// Only remember this device after the existing server-side identity check succeeds.
(async()=>{try{const r=await fetch('/api/admin/identity',{redirect:'error',cache:'no-store'});if(!r.ok)return;const j=await r.json();if(j.admin===true&&j.name==='CodeEng541')localStorage.setItem('maple-admin-device-v273','1')}catch{}})();
