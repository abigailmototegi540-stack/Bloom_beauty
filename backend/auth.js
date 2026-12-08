import {allowedOrigin} from './origin.js';
import {randomBytes,createHash,scrypt as scryptCb,timingSafeEqual} from 'node:crypto';
import {promisify} from 'node:util';
const scrypt=promisify(scryptCb);
const hash=v=>createHash('sha256').update(v).digest('hex');
const cookieName='bloom_session';
const secure=()=>process.env.NODE_ENV==='production';
const options=()=>({httpOnly:true,sameSite:'strict',secure:secure(),path:'/api'});
export async function passwordHash(password,salt=randomBytes(16).toString('hex')){return salt+':'+(await scrypt(password,salt,64)).toString('hex');}
export async function verifyPassword(password,stored){if(typeof stored!=='string'||! /^[a-f0-9]{32}:[a-f0-9]{128}$/.test(stored))return false;const [salt,key]=stored.split(':');return timingSafeEqual(Buffer.from(key,'hex'),await scrypt(password,salt,64));}
function token(req){return (req.headers.cookie||'').split(';').map(v=>v.trim()).find(v=>v.startsWith(cookieName+'='))?.slice(cookieName.length+1)||'';}
export async function adminSession(req,res,db,id){
 const previous=token(req);
 if(/^[a-f0-9]{64}$/.test(previous))await db.query('DELETE FROM admin_sessions WHERE token_hash=$1',[hash(previous)]);
 await db.query('DELETE FROM admin_sessions WHERE expires_at<=now()');
 const secret=randomBytes(32).toString('hex');
 await db.query("INSERT INTO admin_sessions(token_hash,admin_id,expires_at) VALUES($1,$2,now()+interval '8 hours')",[hash(secret),id]);
 res.cookie(cookieName,secret,{...options(),maxAge:8*3600000});
}
export function registerAuth(app,db){
 app.use('/api/admin',(req,res,next)=>{res.set('Cache-Control','no-store');if(!['GET','HEAD','OPTIONS'].includes(req.method)){const origin=req.get('origin');const expected=process.env.APP_ORIGIN||'http://localhost:5173';if(!allowedOrigin(req))return res.status(403).json({error:'Origin not allowed'});}next();});
 app.post('/api/admin/login',async(req,res)=>{
 const {username,password}=req.body||{};if(typeof username!=='string'||username.length>100||typeof password!=='string'||password.length>256||!password)return res.status(400).json({error:'Invalid credentials'});
 const {rows}=await db.query('SELECT id,password_hash FROM admin_users WHERE username=$1 AND active',[username]);
 const valid=await verifyPassword(password,rows[0]?.password_hash||'0'.repeat(32)+':'+ '0'.repeat(128));
 if(!valid||!rows.length)return res.status(401).json({error:'Invalid credentials'});
 await db.query('DELETE FROM admin_sessions WHERE expires_at<=now()');
 const previous=token(req);
 if(/^[a-f0-9]{64}$/.test(previous))await db.query('DELETE FROM admin_sessions WHERE token_hash=$1',[hash(previous)]);
 const secret=randomBytes(32).toString('hex');
 await db.query("INSERT INTO admin_sessions(token_hash,admin_id,expires_at) VALUES($1,$2,now()+interval '8 hours')",[hash(secret),rows[0].id]);
 res.cookie(cookieName,secret,{...options(),maxAge:8*3600000});res.json({data:{authenticated:true}});
 });
 app.use('/api/admin',async(req,res,next)=>{const secret=token(req);if(!/^[a-f0-9]{64}$/.test(secret))return res.status(401).json({error:'Unauthorized'});const {rows}=await db.query('SELECT s.admin_id FROM admin_sessions s JOIN admin_users u ON u.id=s.admin_id WHERE s.token_hash=$1 AND s.expires_at>now() AND u.active',[hash(secret)]);if(!rows.length)return res.status(401).json({error:'Unauthorized'});req.adminId=rows[0].admin_id;next();});
 app.post('/api/admin/logout',async(req,res)=>{await db.query('DELETE FROM admin_sessions WHERE token_hash=$1',[hash(token(req))]);res.clearCookie(cookieName,options());res.json({data:{authenticated:false}});});
}
