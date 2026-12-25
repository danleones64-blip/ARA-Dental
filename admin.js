let rows=[],info;
const cols=['ref','name','age','contact','email','d','t','procedure_name','status'],heads=['Code','Name','Age','Contact','Email','Date','Time','Procedure','Status'];
const table=extra=>'<table border="1"><tr>'+heads.map(h=>`<th>${h}</th>`).join('')+'</tr>'+rows.map(r=>'<tr>'+cols.map(c=>`<td>${esc(r[c])}</td>`).join('')+(extra?extra(r):'')+'</tr>').join('')+'</table>';
async function load(){
 rows=await api('bookings',{});info=await api('info');
 $('#list').innerHTML=table(r=>r.status=='Booked'?`<td class="np"><button data-r="${r.ref}" data-s="Done">Done</button> <button data-r="${r.ref}" data-s="Cancelled">Cancel</button></td>`:'');
 $('#stats').textContent=['Booked','Done','Cancelled'].map(s=>s+': '+rows.filter(r=>r.status==s).length).join(', ');
 for(const t of ['dentists','procedures'])$('#'+t).innerHTML=[...info[t],{id:0,name:''}].map(x=>`<div class="row"><input value="${esc(x.name)}" placeholder="Add new"><button data-tb="${t}" data-id="${x.id}">Save</button>${x.id?`<button data-tb="${t}" data-id="${x.id}" data-del="1">Delete</button>`:''}</div>`).join('');
 duty();
}
async function duty(){
 const d=$('#dd').value;if(!d)return $('#duty').innerHTML='';
 const on=(await api('day',null,'&d='+d)).dentists.map(x=>x.id);
 $('#duty').innerHTML=info.dentists.map(x=>`<span><input type="checkbox" value="${x.id}" ${on.includes(x.id)?'checked':''}> ${esc(x.name)}</span>`).join('');
}
$('#dd').onchange=duty;
$('#sd').onclick=async()=>{if(!$('#dd').value)return alert('Pick a date');await api('duty',{d:$('#dd').value,ids:[...document.querySelectorAll('#duty :checked')].map(x=>x.value)});alert('Saved')};
document.querySelector('main').addEventListener('click',async e=>{const b=e.target.dataset;
 if(b.s&&confirm('Mark as '+b.s+'?')){await api('setstatus',{ref:b.r,status:b.s});load()}
 if(b.tb){const n=b.del?'':e.target.parentNode.querySelector('input').value.trim();if((b.del&&confirm('Delete?'))||n){await api('save',{table:b.tb,id:b.id,name:n});load()}}});
function save(name,type,text){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+text],{type}));a.download=name;a.click()}
const cell=v=>{v=String(v??'');if(/^[=+\-@]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};
$('#csv').onclick=()=>save('bookings.csv','text/csv',[heads,...rows.map(r=>cols.map(c=>r[c]))].map(l=>l.map(cell).join(',')).join('\r\n'));
$('#word').onclick=()=>save('bookings.doc','application/msword','<html><meta charset="utf-8"><h2>ARA Dental bookings</h2>'+table()+'</html>');
function enter(){$('#nav').hidden=false;show('bk');return load()}
$('#lf').onsubmit=async e=>{e.preventDefault();await api('login',Object.fromEntries(new FormData(e.target)));e.target.reset();enter()};
$('#out').onclick=async()=>{await api('logout',{});location.reload()};
$('#pf').onsubmit=async e=>{e.preventDefault();await api('password',Object.fromEntries(new FormData(e.target)));e.target.reset();alert('Password changed')};
