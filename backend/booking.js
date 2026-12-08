import {staffWindow} from './schedule.js';
const validId=v=>typeof v==='string'&&/^[1-9][0-9]{0,18}$/.test(v)&&BigInt(v)<=9223372036854775807n;
export function bookingWindow(date,now=Date.now()){
 if(typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date))return null;
 const day=new Date(date+'T00:00:00Z');if(!Number.isFinite(+day)||day.toISOString().slice(0,10)!==date)return null;
 const start=Date.parse(date+'T09:00:00+02:00'),end=Date.parse(date+'T17:00:00+02:00');
 if(end<=now||start>now+90*86400000)return null;
 return {start,end,closed:day.getUTCDay()===0};
}
export function slotsFor(window,duration,occupied,now=Date.now()){
 if(!window||window.closed||!Number.isInteger(duration)||duration<=0)return [];
 const slots=[];for(let t=window.start;t+duration*60000<=window.end;t+=30*60000){if(t<=now||occupied.some(a=>t<Date.parse(a.ends_at)&&t+duration*60000>Date.parse(a.starts_at)))continue;slots.push(new Date(t+7200000).toISOString().slice(11,16));}return slots;
}
export function registerBooking(app,db){
 async function catalogue(q,service,staff){const s=await q.query('SELECT id,price,duration_minutes FROM services WHERE id=$1 AND active',[service]);const t=await q.query('SELECT t.id FROM staff t JOIN staff_services ss ON ss.staff_id=t.id WHERE t.id=$1 AND t.active AND ss.service_id=$2',[staff,service]);return s.rows.length&&t.rows.length?s.rows[0]:null;}
 app.get('/api/availability',async(req,res)=>{const {service,staff,date}=req.query;let window=bookingWindow(date);if(!validId(service)||!validId(staff)||!window)return res.status(400).json({error:'Invalid selection or date'});const item=await catalogue(db,service,staff);if(!item)return res.status(404).json({error:'Treatment or staff unavailable'});window=await staffWindow(db,staff,date,window);const {rows}=await db.query("SELECT starts_at,ends_at FROM appointments WHERE staff_id=$1 AND status IN ('pending','confirmed') AND starts_at<$3 AND ends_at>$2",[staff,new Date(window.start),new Date(window.end)]);res.json({data:slotsFor(window,item.duration_minutes,rows)});});
 app.post('/api/appointments',async(req,res)=>{const {service,staff,date,time,phone,demoPayment}=req.body||{};const {name,email,id:accountId}=req.customer;let window=bookingWindow(date);if(!validId(service)||!validId(staff)||!window||typeof time!=='string'||!/^\d{2}:\d{2}$/.test(time)||typeof name!=='string'||!name.trim()||name.length>100||typeof email!=='string'||email.length>254||!/^\S+@[^\s@]+\.\S+$/.test(email)||(phone!=null&&(typeof phone!=='string'||phone.length>30)))return res.status(400).json({error:'Invalid booking details'});
 if(demoPayment!==true)return res.status(400).json({error:'Confirm simulated payment first'});
 const client=await db.connect();try{await client.query('BEGIN');await client.query('SELECT id FROM staff WHERE id=$1 FOR UPDATE',[staff]);window=await staffWindow(client,staff,date,window);const item=await catalogue(client,service,staff);if(!item||!slotsFor(window,item.duration_minutes,[]).includes(time)){await client.query('ROLLBACK');return res.status(400).json({error:'Invalid or unavailable appointment time'});}
 const start=new Date(date+'T'+time+':00+02:00'),end=new Date(+start+item.duration_minutes*60000);
 const customer=await client.query('INSERT INTO customers(name,email,phone,account_id) VALUES($1,$2,$3,$4) RETURNING id',[name.trim(),email.trim().toLowerCase(),phone||null,accountId]);
 const result=await client.query('INSERT INTO appointments(customer_id,staff_id,service_id,starts_at,ends_at,price,status,payment_status) VALUES($1,$2,$3,$4,$5,$6,\'confirmed\',\'simulated_approved\') RETURNING id,status,price,starts_at,payment_status',[customer.rows[0].id,staff,service,start,end,item.price]);await client.query('COMMIT');res.status(201).json({data:result.rows[0]});
 }catch(e){await client.query('ROLLBACK');if(e.code==='23P01')return res.status(409).json({error:'This time is no longer available. Choose another.'});throw e;}finally{client.release();}});
}