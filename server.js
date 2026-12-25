// Node.js alternative to api.php. Use one or the other.
process.env.TZ='Asia/Manila';
const express=require('express'),session=require('express-session'),mysql=require('mysql2/promise'),bcrypt=require('bcryptjs'),crypto=require('crypto'),path=require('path');
const db=mysql.createPool({host:'localhost',user:'root',password:'',database:'ara_dental',dateStrings:true});
const q=async(sql,...p)=>(await db.execute(sql,p))[0];
const SLOTS=['09:00','10:00','11:00','13:00','14:00','15:00','16:00'];
const app=express();
app.use(express.json({type:()=>true}));
app.use(session({secret:crypto.randomBytes(32).toString('hex'),resave:false,saveUninitialized:false,cookie:{httpOnly:true,sameSite:'strict'}}));
const fail=(msg,code=400)=>{throw Object.assign(Error(msg),{status:code})};
const storedHash=async()=>(await q("SELECT v FROM settings WHERE k='password'"))[0].v;

app.all('/api.php',async(req,res)=>{
 try{
  const a=req.query.a,i=req.body||{},d=String(req.query.d||i.d||'');
  const v=k=>String(i[k]??'').trim();
  if(a!=='info'&&a!=='day'&&req.method!=='POST')fail('POST only',405);
  if(['bookings','setstatus','password','save','duty'].includes(a)&&!req.session.admin)fail('Please log in',401);
  let out={ok:1};
  if(a==='info')out={procedures:await q('SELECT * FROM procedures ORDER BY id'),dentists:await q('SELECT * FROM dentists'),slots:SLOTS};
  else if(a==='day'){
   const duty=await q('SELECT ids FROM duty WHERE d=?',d);let all=await q('SELECT * FROM dentists');
   if(duty.length){const ids=duty[0].ids.split(',').map(Number);all=all.filter(x=>ids.includes(x.id))}
   out={dentists:all,taken:(await q('SELECT t FROM bookings WHERE d=? AND slot IS NOT NULL',d)).map(x=>x.t)};
  }else if(a==='book'){
   const t=v('t'),age=parseInt(v('age'),10),when=new Date(d+'T'+t);
   if(!/^\d{4}-\d\d-\d\d$/.test(d)||!SLOTS.includes(t)||!(when>new Date())||when.getDay()===0)fail('That date or time is not available');
   if(!v('name')||!(age>=1&&age<=120)||!/^[0-9+ -]{7,20}$/.test(v('contact')))fail('Check your name, age and contact number');
   if(v('email')&&!/^\S+@\S+\.\S+$/.test(v('email')))fail('Email address is not valid');
   if(!(await q('SELECT 1 FROM procedures WHERE name=?',v('procedure'))).length)fail('Choose a procedure');
   const ref=crypto.randomBytes(4).toString('hex').toUpperCase();
   try{await q('INSERT INTO bookings(ref,name,age,contact,email,d,t,procedure_name,slot) VALUES(?,?,?,?,?,?,?,?,?)',ref,v('name'),age,v('contact'),v('email'),d,t,v('procedure'),d+' '+t)}
   catch(e){if(e.code==='ER_DUP_ENTRY')fail('Someone just booked that time. Pick another.',409);throw e}
   out={ref};
  }else if(a==='cancel'){
   const r=await q("UPDATE bookings SET status='Cancelled',slot=NULL WHERE ref=? AND contact=? AND slot IS NOT NULL",v('ref').toUpperCase(),v('contact'));
   if(!r.affectedRows)fail('No active booking matches that code and number',404);
  }else if(a==='login'){
   await q("INSERT IGNORE INTO settings VALUES('password',?)",await bcrypt.hash('AdminAraDental',10));
   if(!await bcrypt.compare(v('password'),await storedHash())){await new Promise(r=>setTimeout(r,2000));fail('Wrong password',401)}
   await new Promise(r=>req.session.regenerate(r));req.session.admin=true;
  }else if(a==='logout')req.session.destroy(()=>{});
  else if(a==='bookings')out=await q('SELECT ref,name,age,contact,email,d,t,procedure_name,status FROM bookings ORDER BY d,t');
  else if(a==='setstatus'){
   if(!['Done','Cancelled'].includes(v('status')))fail('Bad status');
   await q("UPDATE bookings SET status=?,slot=IF(?='Cancelled',NULL,slot) WHERE ref=?",v('status'),v('status'),v('ref'));
  }else if(a==='password'){
   if(!await bcrypt.compare(v('old'),await storedHash()))fail('Current password is wrong');
   if(v('new').length<8)fail('Use at least 8 characters');
   await q("UPDATE settings SET v=? WHERE k='password'",await bcrypt.hash(v('new'),10));
  }else if(a==='save'){
   const tb=v('table')==='dentists'?'dentists':'procedures',id=Number(v('id'))||0,n=v('name');
   if(!id&&n)await q(`INSERT INTO ${tb}(name) VALUES(?)`,n);
   else if(!n)await q(`DELETE FROM ${tb} WHERE id=?`,id);
   else await q(`UPDATE ${tb} SET name=? WHERE id=?`,n,id);
  }else if(a==='duty')await q('REPLACE INTO duty VALUES(?,?)',d,(i.ids||[]).map(Number).join(','));
  else fail('Unknown action',404);
  res.json(out);
 }catch(e){if(!e.status)console.error(e);res.status(e.status||500).json({error:e.status?e.message:'Server error. Check the database setup.'})}
});
// serve only the public files
for(const f of ['index.html','admin.html','style.css','common.js','app.js','admin.js','logo.jpg','hero.jpg'])
 app.get(f==='index.html'?['/','/index.html']:'/'+f,(req,res)=>res.sendFile(path.join(__dirname,f)));
app.listen(3000,()=>console.log('http://localhost:3000'));
