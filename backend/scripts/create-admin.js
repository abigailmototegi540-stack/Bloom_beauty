import 'dotenv/config';import pg from 'pg';import {passwordHash} from '../auth.js';
const username=process.argv[2];const password=process.env.NEW_ADMIN_PASSWORD;
if(!username||username.length>100||!password||password.length<14||password.length>256){console.error('Supply username and NEW_ADMIN_PASSWORD (14–256 characters) securely through the environment.');process.exit(1);}
const pool=new pg.Pool({connectionString:process.env.DATABASE_URL});
try{await pool.query('INSERT INTO admin_users(username,password_hash) VALUES($1,$2)',[username,await passwordHash(password)]);console.log('Administrator created.');}finally{await pool.end();}
