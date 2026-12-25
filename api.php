<?php
// Change these if your MySQL login differs (XAMPP default: root, no password)
$DB=['localhost','root','','ara_dental'];
date_default_timezone_set('Asia/Manila');
session_start(['cookie_httponly'=>true,'cookie_samesite'=>'Strict']);
header('Content-Type: application/json');
mysqli_report(MYSQLI_REPORT_ERROR|MYSQLI_REPORT_STRICT);
function out($x,$c=200){http_response_code($c);echo json_encode($x);exit;}
function q($sql,...$p){global $db;$s=$db->prepare($sql);if($p)$s->bind_param(str_repeat('s',count($p)),...$p);$s->execute();$r=$s->get_result();return $r?$r->fetch_all(MYSQLI_ASSOC):[];}
function admin(){if(empty($_SESSION['admin']))out(['error'=>'Please log in'],401);}
const SLOTS=['09:00','10:00','11:00','13:00','14:00','15:00','16:00'];
try{
$db=new mysqli(...$DB);$db->set_charset('utf8mb4');
$in=json_decode(file_get_contents('php://input'),true)?:[];
$a=$_GET['a']??'';$d=$_GET['d']??($in['d']??'');
if($a!='info'&&$a!='day'&&$_SERVER['REQUEST_METHOD']!='POST')out(['error'=>'POST only'],405);
$v=fn($k)=>trim((string)($in[$k]??''));
switch($a){
case 'info': out(['procedures'=>q('SELECT * FROM procedures ORDER BY id'),'dentists'=>q('SELECT * FROM dentists'),'slots'=>SLOTS]);
case 'day':
 $duty=q('SELECT ids FROM duty WHERE d=?',$d);$all=q('SELECT * FROM dentists');
 if($duty){$ids=explode(',',$duty[0]['ids']);$all=array_values(array_filter($all,fn($x)=>in_array($x['id'],$ids)));}
 out(['taken'=>array_column(q("SELECT t FROM bookings WHERE d=? AND slot IS NOT NULL",$d),'t'),'dentists'=>$all]);
case 'book':
 $t=$v('t');$age=(int)$v('age');$when=strtotime("$d $t");
 if(!preg_match('/^\d{4}-\d\d-\d\d$/',$d)||!in_array($t,SLOTS)||!$when||$when<time()||date('w',$when)==0)out(['error'=>'That date or time is not available'],400);
 if($v('name')===''||$age<1||$age>120||!preg_match('/^[0-9+ -]{7,20}$/',$v('contact')))out(['error'=>'Check your name, age and contact number'],400);
 if($v('email')!==''&&!filter_var($v('email'),FILTER_VALIDATE_EMAIL))out(['error'=>'Email address is not valid'],400);
 if(!q('SELECT 1 FROM procedures WHERE name=?',$v('procedure')))out(['error'=>'Choose a procedure'],400);
 $ref=strtoupper(bin2hex(random_bytes(4)));
 try{q('INSERT INTO bookings(ref,name,age,contact,email,d,t,procedure_name,slot) VALUES(?,?,?,?,?,?,?,?,?)',$ref,$v('name'),$age,$v('contact'),$v('email'),$d,$t,$v('procedure'),"$d $t");}
 catch(mysqli_sql_exception $e){if($e->getCode()==1062)out(['error'=>'Someone just booked that time. Pick another.'],409);throw $e;}
 out(['ref'=>$ref]);
case 'cancel':
 q("UPDATE bookings SET status='Cancelled',slot=NULL WHERE ref=? AND contact=? AND slot IS NOT NULL",strtoupper($v('ref')),$v('contact'));
 $db->affected_rows?out(['ok'=>1]):out(['error'=>'No active booking matches that code and number'],404);
case 'login':
 q("INSERT IGNORE INTO settings VALUES('password',?)",password_hash('AdminAraDental',PASSWORD_DEFAULT));
 if(!password_verify($v('password'),q("SELECT v FROM settings WHERE k='password'")[0]['v'])){sleep(2);out(['error'=>'Wrong password'],401);}
 session_regenerate_id(true);$_SESSION['admin']=1;out(['ok'=>1]);
case 'logout': session_destroy();out(['ok'=>1]);
case 'bookings': admin();out(q('SELECT ref,name,age,contact,email,d,t,procedure_name,status FROM bookings ORDER BY d,t'));
case 'setstatus': admin();
 if(!in_array($v('status'),['Done','Cancelled']))out(['error'=>'Bad status'],400);
 q('UPDATE bookings SET status=?,slot=IF(?="Cancelled",NULL,slot) WHERE ref=?',$v('status'),$v('status'),$v('ref'));out(['ok'=>1]);
case 'password': admin();
 if(!password_verify($v('old'),q("SELECT v FROM settings WHERE k='password'")[0]['v']))out(['error'=>'Current password is wrong'],400);
 if(strlen($v('new'))<8)out(['error'=>'Use at least 8 characters'],400);
 q("UPDATE settings SET v=? WHERE k='password'",password_hash($v('new'),PASSWORD_DEFAULT));out(['ok'=>1]);
case 'save': admin(); // procedures and dentists: add, rename, delete (blank name)
 $tb=$v('table')==='dentists'?'dentists':'procedures';$id=(int)$v('id');$n=$v('name');
 if(!$id&&$n!=='')q("INSERT INTO $tb(name) VALUES(?)",$n);elseif($n==='')q("DELETE FROM $tb WHERE id=?",$id);else q("UPDATE $tb SET name=? WHERE id=?",$n,$id);
 out(['ok'=>1]);
case 'duty': admin();q('REPLACE INTO duty VALUES(?,?)',$d,implode(',',array_map('intval',$in['ids']??[])));out(['ok'=>1]);
default: out(['error'=>'Unknown action'],404);
}}catch(Throwable $e){error_log($e);out(['error'=>'Server error. Check the database setup.'],500);}
