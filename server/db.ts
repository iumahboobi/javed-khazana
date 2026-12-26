import pg from 'pg';
import { randomUUID } from 'node:crypto';
import type { Catalog, Category, OrderRequest } from '../shared/catalog';
const {Pool}=pg;
export function database() {
 if(!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required');
 return new Pool({connectionString:process.env.DATABASE_URL,max:5,connectionTimeoutMillis:5000,statement_timeout:5000});
}
type Pool=InstanceType<typeof Pool>;
type Row={id:number;name:string;category:Category;description:string;specs:string[];price_afn:number;stock:number;image_cell:number;featured:boolean};
export async function catalog(pool:Pool):Promise<Catalog>{
 const [products,settings]=await Promise.all([pool.query<Row>('SELECT id,name,category,description,specs,price_afn,stock,image_cell,featured FROM products WHERE active ORDER BY id'),pool.query<{sample_catalog:boolean;whatsapp_phone:string|null}>('SELECT sample_catalog,whatsapp_phone FROM store_settings WHERE id=1')]);
 if(!settings.rows[0])throw new Error('Store settings missing');
 return {sample:settings.rows[0].sample_catalog,whatsapp:settings.rows[0].whatsapp_phone,products:products.rows.map(p=>({id:p.id,name:p.name,category:p.category,description:p.description,specs:p.specs,price:p.price_afn,stock:p.stock,cell:p.image_cell,featured:p.featured}))};
}
export async function createOrder(pool:Pool, order:OrderRequest){
 const c=await pool.connect();
 try{
  await c.query('BEGIN');
  const settings=await c.query<{sample_catalog:boolean}>('SELECT sample_catalog FROM store_settings WHERE id=1');
  if(settings.rows[0]?.sample_catalog!==false) throw new Error('Ordering is unavailable for the sample catalog.');
  const result=await c.query<{id:number;name:string;stock:number;price_afn:number}>('SELECT id,name,stock,price_afn FROM products WHERE active AND id=ANY($1::integer[]) FOR SHARE',[order.items.map(i=>i.productId)]);
  const lines=order.items.map(i=>{const p=result.rows.find(row=>row.id===i.productId);if(!p||p.stock<i.quantity)throw new Error('An item is unavailable. Please review your bag.');return {p,q:i.quantity};});
  const total=lines.reduce((sum,{p,q})=>sum+p.price_afn*q,0);
  const id=randomUUID();
  await c.query('INSERT INTO orders(id,customer_name,phone,city,note,total_afn) VALUES($1,$2,$3,$4,$5,$6)',[id,order.name,order.phone,order.city,order.note,total]);
  for(const {p,q} of lines)await c.query('INSERT INTO order_items(order_id,product_id,product_name,quantity,unit_price_afn) VALUES($1,$2,$3,$4,$5)',[id,p.id,p.name,q,p.price_afn]);
  await c.query('COMMIT');
  return {reference:id,total,status:'inquiry' as const};
 }catch(error){await c.query('ROLLBACK').catch(()=>{});throw error;}finally{c.release();}
}
