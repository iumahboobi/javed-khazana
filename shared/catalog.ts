export const categories = ['Phones','Computers','Audio','Wearables','Accessories','Networking'] as const;
export type Category = typeof categories[number];
export interface Product {
  id: number;
  name: string;
  category: Category;
  description: string;
  specs: string[];
  price: number;
  stock: number;
  cell: number;
  featured: boolean;
}
export interface Catalog { products: Product[]; sample: boolean; whatsapp: string | null; }
export type Cart = Record<number, number>;
export interface OrderItem { productId:number; quantity:number; }
export interface OrderRequest { name:string; phone:string; city:string; note:string; items:OrderItem[]; }
export const sampleCatalog: Catalog = {
 sample:true, whatsapp:null,
 products:[
  {id:1,name:'Nova 5G Smartphone',category:'Phones',description:'A vibrant everyday smartphone with a smooth display, a versatile camera system and room for all your apps.',specs:['6.5-inch display','128 GB storage','5G connectivity','Triple rear camera'],price:22900,stock:12,cell:0,featured:true},
  {id:2,name:'AirBook 14 Laptop',category:'Computers',description:'A slim portable laptop for your studies, work and everyday entertainment.',specs:['14-inch display','16 GB RAM','512 GB SSD','USB-C charging'],price:52900,stock:7,cell:1,featured:true},
  {id:3,name:'Studio Wireless Headphones',category:'Audio',description:'Comfortable over-ear headphones with immersive sound for travel, calls and daily listening.',specs:['Active noise cancellation','Bluetooth 5.3','Over-ear design','USB-C charging'],price:4950,stock:18,cell:2,featured:true},
  {id:4,name:'Pulse Smart Watch',category:'Wearables',description:'Stay connected on the move with everyday activity tracking and notifications.',specs:['1.8-inch touch display','Activity tracking','Bluetooth notifications','Adjustable strap'],price:3890,stock:15,cell:3,featured:true},
  {id:5,name:'Pocket True Wireless Earbuds',category:'Audio',description:'Lightweight earbuds in a compact charging case for music and hands-free calls.',specs:['Bluetooth 5.3','Charging case','Touch controls','Built-in microphone'],price:1850,stock:24,cell:4,featured:false},
  {id:6,name:'Wave Bluetooth Speaker',category:'Audio',description:'Take your favorite audio anywhere with a compact portable speaker.',specs:['Portable wireless audio','USB-C charging','Integrated controls','Rechargeable battery'],price:2690,stock:13,cell:5,featured:false},
  {id:7,name:'65W USB-C Fast Charger',category:'Accessories',description:'A compact multi-device charging adapter for compatible phones, tablets and laptops.',specs:['65 W maximum output','USB-C power delivery','Compact design','Dual-port charging'],price:1190,stock:30,cell:6,featured:false},
  {id:8,name:'20,000 mAh Power Bank',category:'Accessories',description:'Portable backup power for your devices when you are away from an outlet.',specs:['20,000 mAh capacity','USB-C input and output','Battery indicator','Portable design'],price:2190,stock:20,cell:7,featured:false},
  {id:9,name:'Vision 27-inch Monitor',category:'Computers',description:'A spacious monitor suitable for productivity, streaming and a clean desktop setup.',specs:['27-inch display','Full HD resolution','HDMI input','Adjustable stand'],price:12600,stock:5,cell:8,featured:false},
  {id:10,name:'Core Mechanical Keyboard',category:'Computers',description:'A compact mechanical keyboard with tactile keys for daily typing and gaming.',specs:['Compact layout','Mechanical switches','USB connection','Removable keycaps'],price:2990,stock:16,cell:9,featured:false},
  {id:11,name:'Motion Wireless Mouse',category:'Accessories',description:'A simple, comfortable wireless mouse for everyday laptop and desktop use.',specs:['Wireless 2.4 GHz','Optical sensor','USB receiver','Adjustable DPI'],price:890,stock:35,cell:10,featured:false},
  {id:12,name:'Connect Dual-Band Wi-Fi Router',category:'Networking',description:'A dual-band home router designed for a connected work or entertainment setup.',specs:['2.4 GHz and 5 GHz Wi-Fi','Multiple antennas','Ethernet ports','Compact white housing'],price:3250,stock:10,cell:11,featured:false}
 ]
};
export const money = (value:number) => 'AFN ' + value.toLocaleString('en-US',{maximumFractionDigits:0});
export function sanitizeCart(raw:unknown): Cart {
 if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
 return Object.fromEntries(Object.entries(raw).filter(([id,q]) => /^[1-9]\d*$/.test(id) && typeof q==='number' && Number.isInteger(q) && q>0 && q<=99));
}
export function cartLines(cart:Cart, products:Product[]) { return products.filter(p=>cart[p.id]>0).map(p=>({product:p,quantity:Math.min(cart[p.id],p.stock,99)})).filter(x=>x.quantity>0); }
export function cartTotal(cart:Cart, products:Product[]) { return cartLines(cart,products).reduce((s,{product,quantity})=>s+product.price*quantity,0); }
export function cellPosition(cell:number) { return (cell%4)*100/3 + '% ' + Math.floor(cell/4)*50 + '%'; }
export function validateOrder(input:unknown): OrderRequest {
 if (!input || typeof input!=='object') throw new Error('Invalid order');
 const d=input as Record<string,unknown>;
 if(typeof d.name!=='string'||d.name.trim().length<2||d.name.trim().length>100) throw new Error('Enter a name.');
 if(typeof d.phone!=='string'|| !/^\+?[0-9() .-]{7,25}$/.test(d.phone.trim())) throw new Error('Enter a valid phone number.');
 if(typeof d.city!=='string'||d.city.trim().length<2||d.city.trim().length>100) throw new Error('Enter a city.');
 if(typeof d.note!=='string'||d.note.length>500) throw new Error('Note must be under 500 characters.');
 if(!Array.isArray(d.items)||d.items.length<1||d.items.length>50) throw new Error('Add items to your bag.');
 const items:OrderItem[]=[];
 const ids=new Set<number>();
 for(const row of d.items) {
   if(!row || typeof row!=='object' || !Number.isInteger(row.productId)||row.productId<1||!Number.isInteger(row.quantity)||row.quantity<1||row.quantity>99||ids.has(row.productId)) throw new Error('Invalid order items.');
   ids.add(row.productId); items.push({productId:row.productId,quantity:row.quantity});
 }
 return {name:d.name.trim(),phone:d.phone.trim(),city:d.city.trim(),note:d.note.trim(),items};
}
