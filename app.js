let date='',time='',view=new Date(),slots=[];view.setDate(1);
const iso=d=>d.toLocaleDateString('en-CA');
const h12=t=>(+t.slice(0,2)%12||12)+t.slice(2)+(t<'12'?' AM':' PM');
function cal(){
 const y=view.getFullYear(),m=view.getMonth();$('#month').textContent=view.toLocaleString('en',{month:'long',year:'numeric'});
 let h=['Su','Mo','Tu','We','Th','Fr','Sa'].map(x=>`<b>${x}</b>`).join('')+'<i></i>'.repeat(view.getDay());
 for(let i=1;i<=new Date(y,m+1,0).getDate();i++){const d=new Date(y,m,i),s=iso(d);h+=`<button type="button" data-d="${s}" class="${s==date?'on':''}" ${d.getDay()==0||s<iso(new Date())?'disabled':''}>${i}</button>`}
 $('#cal').innerHTML=h;
}
async function day(){
 if(!date)return;
 const r=await api('day',null,'&d='+date);
 $('#docs').textContent=r.dentists.map(x=>x.name).join(', ')||'No dentist on this day. Choose another date.';
 if(r.taken.includes(time)||!r.dentists.length)time='';
 $('#times').innerHTML=slots.map(t=>`<button type="button" data-t="${t}" class="${t==time?'on':''}" ${r.taken.includes(t)||!r.dentists.length||new Date(date+'T'+t)<new Date()?'disabled':''}>${h12(t)}</button>`).join('');
 sum();
}
function sum(){const f=$('#f').elements;$('#sum').textContent=[f.name.value||'Your name',f.procedure.value||'procedure',date||'date',time?h12(time):'time'].join(', ')}
$('#cal').onclick=e=>{if(e.target.dataset.d){date=e.target.dataset.d;time='';cal();day()}};
$('#times').onclick=e=>{if(e.target.dataset.t){time=e.target.dataset.t;day()}};
$('#prev').onclick=()=>{view.setMonth(view.getMonth()-1);cal()};
$('#next').onclick=()=>{view.setMonth(view.getMonth()+1);cal()};
$('#f').oninput=sum;
$('#f').onsubmit=async e=>{
 e.preventDefault();if(!date||!time)return alert('Choose a date and time');
 const b={...Object.fromEntries(new FormData(e.target)),d:date,t:time};
 try{const r=await api('book',b);$('#mine').textContent=`Booked: ${b.name}, ${b.procedure}, ${date} at ${h12(time)}. Booking code: ${r.ref}. Save this code to cancel.`;e.target.reset();time='';show('dash')}finally{day()}
};
$('#c').onsubmit=async e=>{e.preventDefault();if(!confirm('Cancel this appointment?'))return;await api('cancel',Object.fromEntries(new FormData(e.target)));$('#mine').textContent='Appointment cancelled.';e.target.reset();day()};
api('info').then(r=>{slots=r.slots;$('#proc').innerHTML='<option value="">Select procedure</option>'+r.procedures.map(p=>`<option>${esc(p.name)}</option>`).join('');cal();sum();$('#svc').innerHTML=r.procedures.map(p=>`<button data-p="${esc(p.name)}">${esc(p.name)}</button>`).join('')});
$('#svc').onclick=e=>{if(e.target.dataset.p){$('#proc').value=e.target.dataset.p;sum();show('book')}};
// refresh taken times so other people's bookings appear
setInterval(day,20000);
