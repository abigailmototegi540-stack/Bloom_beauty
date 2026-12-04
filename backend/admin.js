import {timingSafeEqual,createHash} from 'node:crypto';
const digest=v=>createHash('sha256').update(v).digest();
const idOk=v=>typeof v==='string'&&/^[1-9][0-9]{0,18}$/.test(v)&&BigInt(v)<=9223372036854775807n;
export function registerAdmin(app,db){
 app.use('/api/admin',(req,res,next)=>{
  res.set('Cache-Control','no-store');
  const secret=process.env.ADMIN_TOKEN;
  if(!secret||secret.length<32)return res.status(503).json({error:'Admin access not configured'});
  const auth=req.get('authorization')||'';
  if(!timingSafeEqual(digest(auth),digest('Bearer '+secret)))return res.status(401).json({error:'Unauthorized'});
  next();
 });
 app.get('/api/admin/summary',async(req,res)=>{
  const {rows}=await db.query("SELECT count(*) FILTER(WHERE status='pending') AS pending,count(*) FILTER(WHERE status='confirmed') AS confirmed,count(*) FILTER(WHERE status='completed') AS completed,coalesce(sum(price) FILTER(WHERE status='completed'),0) AS completed_value FROM appointments");
  res.json({data:rows[0]});
 });
 app.get('/api/admin/appointments',async(req,res)=>{
  const {rows}=await db.query('SELECT a.id,a.starts_at,a.ends_at,a.status,a.price,c.name AS customer,c.email,c.phone,s.name AS service,t.name AS staff FROM appointments a JOIN customers c ON c.id=a.customer_id JOIN services s ON s.id=a.service_id JOIN staff t ON t.id=a.staff_id ORDER BY a.starts_at DESC,a.id DESC LIMIT 100');
  res.json({data:rows});
 });
 app.patch('/api/admin/appointments/:id',async(req,res)=>{
  const {id}=req.params;const status=req.body?.status;
  const from={confirmed:['pending'],cancelled:['pending','confirmed'],completed:['confirmed']};
  if(!idOk(id)||typeof status!=='string'||!Object.hasOwn(from,status))return res.status(400).json({error:'Invalid status or ID'});
  const {rows}=await db.query("UPDATE appointments SET status=$1 WHERE id=$2 AND status=ANY($3::text[]) AND ($1 <> 'completed' OR ends_at<=now()) RETURNING id,status",[status,id,from[status]]);
  if(!rows.length)return res.status(409).json({error:'Appointment missing or transition not allowed'});
  res.json({data:rows[0]});
 });
 app.get('/api/admin/customers',async(req,res)=>{const {rows}=await db.query('SELECT id,name,email,phone FROM customers ORDER BY id DESC LIMIT 100');res.json({data:rows});});
 app.get('/api/admin/services',async(req,res)=>{const {rows}=await db.query('SELECT id,name,price,duration_minutes,active FROM services ORDER BY name,id');res.json({data:rows});});
 app.get('/api/admin/staff',async(req,res)=>{const {rows}=await db.query('SELECT id,name,active FROM staff ORDER BY name,id');res.json({data:rows});});
 app.patch('/api/admin/services/:id',async(req,res)=>{
  const {id}=req.params;const {price,duration_minutes,active}=req.body||{};
  if(!idOk(id)||typeof price!=='string'||!/^\d{1,8}(\.\d{1,2})?$/.test(price)||!Number.isInteger(duration_minutes)||duration_minutes<15||duration_minutes>480||typeof active!=='boolean')return res.status(400).json({error:'Invalid service details'});
  const {rows}=await db.query('UPDATE services SET price=$1,duration_minutes=$2,active=$3 WHERE id=$4 RETURNING id',[price,duration_minutes,active,id]);
  if(!rows.length)return res.status(404).json({error:'Service not found'});res.json({data:rows[0]});
 });
}