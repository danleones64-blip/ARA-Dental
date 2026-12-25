const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
async function api(a,body,qs=''){const r=await fetch('api.php?a='+a+qs,body?{method:'POST',body:JSON.stringify(body)}:{});const j=await r.json();if(!r.ok)throw Error(j.error);return j}
function show(id){document.querySelectorAll('main>section').forEach(s=>s.hidden=s.id!==id);document.querySelectorAll('nav button[onclick]').forEach(b=>b.classList.toggle('act',b.getAttribute('onclick').includes("'"+id+"'")));document.querySelectorAll('details').forEach(d=>d.open=false);scrollTo(0,0)}
addEventListener('unhandledrejection',e=>alert(e.reason.message));
