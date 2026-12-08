import {allowedOrigin} from './origin.js';
import {randomBytes,createHash} from 'node:crypto';import {passwordHash,verifyPassword,adminSession} from './auth.js';import {limiter} from './limits.js';
const hash=s=>createHash('sha256').update(s).digest('hex');
const token=req=>(req.headers.cookie||'').split(';').map(s=>s.trim()).find(s=>s.startsWith('bloom_customer='))?.slice(15)||'';
const opts=()=>({httpOnly:true,sameSite:'strict',secure:process.env.NODE_ENV==='production',path:'/api'});
export function registerCustomer(app,db){
 const origin=(req,res,next)=>allowedOrigin(req)?next():res.status(403).json({error:'Origin not allowed'});
 const requireCustomer=async(req,res,next)=>{res.set('Cache-Control','no-store');const t=token(req);if(!/^[a-f0-9]{64}$/.test(t))return res.status(401).json({error:'Please sign in to book'});const {rows}=await db.query('SELECT a.id,a.name,a.email FROM customer_accounts a JOIN customer_sessions s ON s.account_id=a.id WHERE s.token_hash=$1 AND s.expires_at>now()',[hash(t)]);if(!rows.length)return res.status(401).json({error:'Please sign in'});req.customer=rows[0];next();};
 async function session(req,res,a){const old=token(req);if(old)await db.query('DELETE FROM customer_sessions WHERE token_hash=$1',[hash(old)]);await db.query('DELETE FROM customer_sessions WHERE expires_at<=now()');const t=randomBytes(32).toString('hex');await db.query("INSERT INTO customer_sessions VALUES($1,$2,now()+interval '8 hours')",[hash(t),a.id]);res.cookie('bloom_customer',t,{...opts(),maxAge:28800000});res.set('Cache-Control','no-store').json({data:{name:a.name,email:a.email}});}
 app.post('/api/customer/signup',origin,limiter(8,900000),async(req,res)=>{const {name,email,password}=req.body||{};if(typeof name!=='string'||!name.trim()||name.length>100||typeof email!=='string'||email.length>254||!/^\S+@[^\s@]+\.\S+$/.test(email)||typeof password!=='string'||password.length<14||password.length>256)return res.status(400).json({error:'Enter valid details and a password of at least 14 characters'});try{const {rows}=await db.query('INSERT INTO customer_accounts(name,email,password_hash) VALUES($1,$2,$3) RETURNING id,name,email',[name.trim(),email.trim().toLowerCase(),await passwordHash(password)]);await session(req,res,rows[0]);}catch(e){if(e.code==='23505')return res.status(409).json({error:'Unable to register with these details'});throw e;}});
 app.post('/api/customer/login',origin,limiter(8,900000),async(req,res)=>{const {email,password}=req.body||{};if(typeof email!=='string'||email.length>254||typeof password!=='string'||password.length>256)return res.status(400).json({error:'Invalid credentials'});const {rows}=await db.query('SELECT * FROM customer_accounts WHERE email=$1',[email.trim().toLowerCase()]);const a=rows[0];if(!await verifyPassword(password,a?.password_hash||'0'.repeat(32)+':'+ '0'.repeat(128))||!a)return res.status(401).json({error:'Invalid credentials'});await session(req,res,a);});
 app.post('/api/login',origin,limiter(8,900000),async(req,res)=>{
 const {identifier,password}=req.body||{};
 if(typeof identifier!=='string'||identifier.length>254||typeof password!=='string'||!password||password.length>256)return res.status(400).json({error:'Invalid credentials'});
 const key=identifier.trim().toLowerCase();
 const admin=(await db.query('SELECT id,password_hash FROM admin_users WHERE username=$1 AND active',[key])).rows[0];
 const customer=(await db.query('SELECT id,name,email,password_hash FROM customer_accounts WHERE email=$1',[key])).rows[0];
 const dummy='0'.repeat(32)+':'+ '0'.repeat(128);
 const adminOK=await verifyPassword(password,admin?.password_hash||dummy);
 const customerOK=await verifyPassword(password,customer?.password_hash||dummy);
 if(admin&&adminOK){const old=token(req);if(old)await db.query('DELETE FROM customer_sessions WHERE token_hash=$1',[hash(old)]);res.clearCookie('bloom_customer',opts());await adminSession(req,res,db,admin.id);return res.set('Cache-Control','no-store').json({data:{role:'admin'}});}
 if(customer&&customerOK){const old=(req.headers.cookie||'').split(';').map(s=>s.trim()).find(s=>s.startsWith('bloom_session='))?.slice(14);if(old)await db.query('DELETE FROM admin_sessions WHERE token_hash=$1',[hash(old)]);res.clearCookie('bloom_session',opts());return session(req,res,customer);}
 return res.status(401).json({error:'Invalid credentials'});
 });
 app.get('/api/customer/me',requireCustomer,(req,res)=>res.json({data:req.customer}));
 app.post('/api/customer/logout',origin,requireCustomer,async(req,res)=>{await db.query('DELETE FROM customer_sessions WHERE token_hash=$1',[hash(token(req))]);res.clearCookie('bloom_customer',opts()).json({data:true});});
 app.get('/api/customer/appointments',requireCustomer,async(req,res)=>{const {rows}=await db.query('SELECT a.id,a.starts_at,a.status,a.price,a.payment_status,a.cancellation_fee,s.name FROM appointments a JOIN customers c ON c.id=a.customer_id JOIN services s ON s.id=a.service_id WHERE c.account_id=$1 ORDER BY a.starts_at DESC LIMIT 100',[req.customer.id]);res.json({data:rows});});
 app.post('/api/customer/profile',origin,requireCustomer,async(req,res)=>{
 const name=req.body?.name;if(typeof name!=='string'||!name.trim()||name.length>100)return res.status(400).json({error:'Enter a valid name'});
 const {rows}=await db.query('UPDATE customer_accounts SET name=$1 WHERE id=$2 RETURNING id,name,email',[name.trim(),req.customer.id]);res.json({data:rows[0]});
 });
 app.post('/api/customer/appointments/:id/cancel',origin,requireCustomer,async(req,res)=>{
 const id=req.params.id;if(!/^[1-9][0-9]{0,18}$/.test(id)||BigInt(id)>9223372036854775807n)return res.status(400).json({error:'Invalid appointment'});
 const {rows}=await db.query("UPDATE appointments a SET status='cancelled', cancellation_fee=CASE WHEN a.starts_at<now()+interval '24 hours' THEN 20 ELSE 0 END FROM customers c WHERE a.customer_id=c.id AND c.account_id=$1 AND a.id=$2 AND a.starts_at>now() AND a.status IN ('pending','confirmed') AND (a.starts_at>=now()+interval '24 hours' OR $3::boolean) RETURNING a.id,a.status,a.cancellation_fee",[req.customer.id,id,req.body?.acceptFee===true]);
 if(!rows.length)return res.status(409).json({error:'Appointment cannot be cancelled without accepting any applicable P20 demo fee'});
 res.json({data:rows[0]});
 });
 app.post('/api/appointments',origin,requireCustomer);
}
