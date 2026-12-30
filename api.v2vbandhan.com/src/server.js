import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { pool } from './db.js';
import auth from './routes/auth.js';
import publicRoutes from './routes/public.js';
import admin from './routes/admin.js';
import { corsOrigins } from './utils/cors.js';
import { requiredFieldMessage } from './utils/db-errors.js';
dotenv.config();
const app=express();
app.use(helmet({crossOriginResourcePolicy:{policy:'cross-origin'}}));
app.use(cors({origin:corsOrigins(),credentials:true}));
app.use(express.json({limit:'10mb'}));
app.use(express.urlencoded({extended:true}));
app.use(morgan('dev'));
app.use('/api',rateLimit({windowMs:15*60*1000,limit:500,standardHeaders:true,legacyHeaders:false}));
app.get('/api/health',async(req,res)=>{
 try{await pool.query('SELECT 1');res.json({status:true,message:'API and database connected'});}
 catch(e){res.status(503).json({status:false,message:'Database connection failed'});}
});
app.use('/api/auth',auth);
app.use('/api/public',publicRoutes);
app.use('/api/admin',admin);
// Serve the React production build from the same Node application.
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distPath = path.resolve(__dirname, '../../dist');
app.use(express.static(distPath));
app.get('*',(req,res)=>res.sendFile(path.join(distPath,'index.html'), err=>{ if(err) res.status(404).send('V2V Bandhan frontend build not found. Run npm run build.'); }));
app.use((req,res)=>res.status(404).json({status:false,message:'API route not found'}));
app.use((err,req,res,next)=>{
 console.error(err);
 const required=requiredFieldMessage(err);
 if(required) return res.status(400).json({success:false,status:false,message:required,data:null});
 res.status(err.status||500).json({status:false,message:process.env.NODE_ENV==='production'?'Server error':err.message||'Server error'});
});
const port=Number(process.env.PORT||5000);
app.listen(port,()=>console.log(`V2V Bandhan API running on http://localhost:${port}`));
