import {readFile} from 'node:fs/promises';
import {database} from './db';
import {sampleCatalog} from '../shared/catalog';
const pool=database();
try{
 await pool.query(await readFile(new URL('./schema.sql',import.meta.url),'utf8'));
 const c=await pool.connect();
 try{
  await c.query('BEGIN');
  for(const p of sampleCatalog.products)await c.query('INSERT INTO products(id,name,category,description,specs,price_afn,stock,image_cell,featured) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT(id) DO NOTHING',[p.id,p.name,p.category,p.description,p.specs,p.price,p.stock,p.cell,p.featured]);
  await c.query('INSERT INTO store_settings(id,sample_catalog,whatsapp_phone) VALUES(1,true,NULL) ON CONFLICT(id) DO NOTHING');
  await c.query('COMMIT');
  console.log('Sample catalog seeded; existing rows were preserved.');
 }catch(e){await c.query('ROLLBACK');throw e;}finally{c.release();}
}finally{await pool.end();}
