import express from 'express';
import cors from 'cors';
import {resolve} from 'node:path';
import {database,catalog,createOrder} from './db';
import {validateOrder} from '../shared/catalog';
const app=express();
app.disable('x-powered-by');
const pool=database();
pool.on('error',()=>console.error('Idle PostgreSQL connection error'));
app.use(express.json({limit:'16kb'}));
if(process.env.FRONTEND_ORIGIN)app.use('/api',cors({origin:process.env.FRONTEND_ORIGIN,methods:['GET','POST']}));
app.get('/api/health',async(_req,res)=>{try{await pool.query('SELECT 1');res.json({status:'ok'});}catch{res.status(503).json({status:'unavailable'});}});
app.get('/api/catalog',async(_req,res)=>{try{res.set('Cache-Control','no-cache').json(await catalog(pool));}catch{res.status(503).json({error:'Catalog temporarily unavailable.'});}});
const attempts=new Map<string,{count:number;expires:number}>();
app.post('/api/orders',async(req,res)=>{
 const now=Date.now(),key=req.ip??'unknown';
 for(const [k,v] of attempts)if(v.expires<=now)attempts.delete(k);
 const bucket=attempts.get(key)??{count:0,expires:now+60_000};
 bucket.count++;attempts.set(key,bucket);
 if(bucket.count>5){res.status(429).json({error:'Too many inquiries. Please wait and try again.'});return;}
 let order;try{order=validateOrder(req.body);}catch(e){res.status(400).json({error:e instanceof Error?e.message:'Invalid order'});return;}
 try{res.status(201).json(await createOrder(pool,order));}catch(e){const msg=e instanceof Error?e.message:'';if(msg==='Ordering is unavailable for the sample catalog.'||msg==='An item is unavailable. Please review your bag.')res.status(409).json({error:msg});else res.status(503).json({error:'Unable to receive the inquiry right now.'});}
});
app.use('/api',(_req,res)=>res.status(404).json({error:'Not found'}));
app.use(express.static(resolve('dist')));
app.get('/',(_req,res)=>res.sendFile(resolve('dist/index.html')));
const server=app.listen(Number(process.env.PORT??3001),()=>console.log('Javed Khazana API ready'));
const stop=()=>server.close(()=>void pool.end().finally(()=>process.exit(0)));
process.on('SIGINT',stop);process.on('SIGTERM',stop);
