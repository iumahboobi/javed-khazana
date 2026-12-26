import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleCatalog, cartTotal, sanitizeCart, cellPosition, validateOrder} from './catalog';
test('catalog contains twelve unique products and valid image cells',()=>{
 assert.equal(sampleCatalog.products.length,12);
 assert.equal(new Set(sampleCatalog.products.map(p=>p.id)).size,12);
 assert.equal(cellPosition(11),'100% 100%');
});
test('cart totals clamp to available quantity',()=>{
 assert.equal(cartTotal({1:3,3:1},sampleCatalog.products),73650);
 assert.equal(cartTotal({1:99},sampleCatalog.products),22900*12);
 assert.deepEqual(sanitizeCart({1:2,2:-1,foo:3,3:'1'}),{1:2});
});
test('order validation rejects duplicate items and invalid input',()=>{
 const order={name:'Customer',phone:'+93700000000',city:'Kandahar',note:'',items:[{productId:1,quantity:2}]};
 assert.equal(validateOrder(order).items[0].quantity,2);
 assert.throws(()=>validateOrder({...order,items:[...order.items,...order.items]}));
 assert.throws(()=>validateOrder({...order,phone:'invalid'}));
});
import {localizeProduct,translate} from '../src/i18n';
test('Pashto and Dari sample translations preserve catalog identity, prices, and inventory',()=>{
 for(const lang of ['ps','fa'] as const){
  const localized=sampleCatalog.products.map(p=>localizeProduct(p,lang));
  for(const [i,p] of localized.entries()){
   const original=sampleCatalog.products[i];
   assert.notEqual(p.name,original.name);
   assert.notEqual(p.description,original.description);
   assert.equal(p.specs.length,original.specs.length);
   assert.deepEqual([p.id,p.price,p.stock,p.category,p.cell],[original.id,original.price,original.stock,original.category,original.cell]);
  }
  assert.equal(cartTotal({1:2,4:1},localized),cartTotal({1:2,4:1},sampleCatalog.products));
  assert.notEqual(translate(lang,'Shopping cart'),'Shopping cart');
 }
 const newProduct={...sampleCatalog.products[0],name:'New inventory item'};
 assert.equal(localizeProduct(newProduct,'fa'),newProduct);
});
import {DEFAULT_SHOP_WHATSAPP,whatsappNumber,whatsappLink} from './whatsapp';
test('WhatsApp links normalize known numbers and preserve localized order text',()=>{
 assert.equal(whatsappNumber('+93 700 000 000'),'93700000000');
 assert.equal(whatsappNumber('0093 700 000 000'),'93700000000');
 assert.equal(whatsappNumber('not configured'),null);
 const message='*JAVED KHAZANA*\n2 × موبایل — 1,000 AFN';
 const link=new URL(whatsappLink('93700000000',message));
 assert.equal(link.pathname,'/93700000000');
 assert.equal(link.searchParams.get('text'),message);
 const share=new URL(whatsappLink(null,message));
 assert.equal(share.pathname,'/');
 assert.equal(share.searchParams.get('text'),message);
});

test('Javed Khazana default WhatsApp destination is the confirmed store number',()=>{
 assert.equal(whatsappNumber(DEFAULT_SHOP_WHATSAPP),'93730989820');
 assert.equal(new URL(whatsappLink(DEFAULT_SHOP_WHATSAPP,'JAVED KHAZANA')).pathname,'/93730989820');
});
