import expressStatic from 'express';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {registerCustomer} from './customer-auth.js';
import {registerSchedule} from './schedule.js';
import {registerAuth} from './auth.js';
import {limiter} from './limits.js';
import {registerAdmin} from './admin.js';
import {registerBooking} from './booking.js';
export function createApp(express, helmet, db) {
  const app = express();
  app.disable('x-powered-by');
  app.use(helmet({contentSecurityPolicy:{directives:{imgSrc:["'self'","data:",'https://images.unsplash.com','https://images.pexels.com'],styleSrc:["'self'","'unsafe-inline'"]}}}));
  if(process.env.RENDER==='true') app.set('trust proxy',1);
  app.use(express.json({limit:'16kb'}));
  app.get('/api/health', (_req,res) => res.json({status:'ok'}));
  app.get('/api/ready', async (_req,res) => {
    try { await db.query('SELECT 1 FROM services LIMIT 1'); res.json({status:'ready'}); }
    catch { res.status(503).json({status:'unavailable'}); }
  });
  app.get('/api/services', async (_req,res) => {
    const {rows} = await db.query('SELECT id,name,price,duration_minutes,category FROM services WHERE active ORDER BY name,id');
    res.json({data:rows});
  });
  app.get('/api/services/:id', async (req,res) => {
    const id = req.params.id;
    if (!/^[1-9][0-9]{0,18}$/.test(id) || BigInt(id)>9223372036854775807n) return res.status(400).json({error:'Invalid service ID'});
    const {rows} = await db.query('SELECT id,name,price,duration_minutes FROM services WHERE active AND id=$1',[id]);
    if (!rows.length) return res.status(404).json({error:'Service not found'});
    res.json({data:rows[0]});
  });
  app.get('/api/staff', async (_req,res) => {
    const {rows} = await db.query('SELECT id,name FROM staff WHERE active ORDER BY name,id');
    res.json({data:rows});
  });
  app.post('/api/appointments',limiter(10,3600000));
  app.post('/api/admin/login',limiter(8,900000));
  app.get('/api/products',async(req,res)=>{const {rows}=await db.query('SELECT id,name,category,price FROM products ORDER BY name');res.json({data:rows});});
  registerCustomer(app,db);
  registerBooking(app,db);
  registerAuth(app,db);
  registerAdmin(app,db);
  registerSchedule(app,db);
  if(process.env.NODE_ENV==='production'){
    const dist=fileURLToPath(new URL('../frontend/dist/',import.meta.url));
    app.use(expressStatic.static(dist,{setHeaders(res,file){if(file.endsWith(".html"))res.setHeader("Cache-Control","no-cache, must-revalidate");}}));
    app.get(/^(?!\/api(?:\/|$)).*$/,(_req,res)=>{res.setHeader('Cache-Control','no-cache, must-revalidate');res.sendFile(path.join(dist,'index.html'));});
  }
  app.use((_req,res) => res.status(404).json({error:'Not found'}));
  app.use((err,_req,res,_next) => {
    if (err.type==='entity.parse.failed') return res.status(400).json({error:'Invalid JSON'});
    if (err.type==='entity.too.large') return res.status(413).json({error:'Request too large'});
    console.error('API request failed:',err.code || 'unknown');
    res.status(500).json({error:'Internal server error'});
  });
  return app;
}
