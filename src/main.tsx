import React,{useEffect,useMemo,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {ArrowRight,ArrowLeft,Search,ShoppingBag,Heart,SlidersHorizontal,Smartphone,Laptop,Headphones,Watch,Plug,Wifi,LayoutGrid,Menu,X,Plus,Minus,Trash2,Check,Copy,Package,ShieldCheck,MessageCircle,ChevronDown,MapPin,Sparkles,ShoppingCart,Inbox} from 'lucide-react';
import {categories,sampleCatalog,money,sanitizeCart,cartLines,cartTotal,cellPosition,validateOrder,type Product,type Catalog,type Cart,type Category} from '../shared/catalog';
import './style.css';
import {DEFAULT_SHOP_WHATSAPP,whatsappLink,whatsappNumber} from '../shared/whatsapp';
import {languages,translate,localizeProduct,type Language} from './i18n';
type Filter='All'|Category;
type Sort='featured'|'low'|'high'|'name';
type Drawer='cart'|'checkout'|null;
const catIcons={Phones:Smartphone,Computers:Laptop,Audio:Headphones,Wearables:Watch,Accessories:Plug,Networking:Wifi};
const storeKey='javed-khazana';
function read<T>(key:string,fallback:T):T {try{return JSON.parse(localStorage.getItem(storeKey+'-'+key)??'null')??fallback;}catch{return fallback;}}
function save(key:string,value:unknown){try{localStorage.setItem(storeKey+'-'+key,JSON.stringify(value));}catch{}}
const apiBase=(import.meta.env.VITE_API_URL as string|undefined)?.replace(/\/$/,'')??'';
function Brand({lang}:{lang:Language}){const t=(key:string)=>translate(lang,key);return <div className="brand"><div className="brand-icon"><Package size={23} strokeWidth={2.5}/></div><div className="brand-name" dir="ltr">javed<span>khazana</span><small dir={lang==='en'?'ltr':'rtl'}> {t("ELECTRONICS")}</small></div></div>;}
function ProductImage({product}: {product:Product}){return <div className="product-image" style={{backgroundPosition:cellPosition(product.cell)}} role="img" aria-label={product.name}/>;}
function Modal({open,close,label,drawer=false,children}:{open:boolean;close:()=>void;label:string;drawer?:boolean;children:React.ReactNode}){
 const ref=useRef<HTMLDialogElement>(null);
 useEffect(()=>{const d=ref.current;if(!d)return;if(open&&!d.open)d.showModal();else if(!open&&d.open)d.close();},[open]);
 return <dialog ref={ref} className={drawer?'drawer':'dialog'} aria-label={label} onCancel={e=>{e.preventDefault();close();}} onClick={e=>{if(e.target===ref.current){const r=ref.current.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();}}}>{children}</dialog>;
}
function App(){
 const [lang,setLang]=useState<Language>(()=>{const saved=read<unknown>('language','en');return saved==='ps'||saved==='fa'?saved:'en';});
 const t=(key:string)=>translate(lang,key);
 const [rawCatalog,setCatalog]=useState<Catalog>(sampleCatalog);
 const catalog=useMemo(()=>({...rawCatalog,products:rawCatalog.products.map(p=>localizeProduct(p,lang))}),[rawCatalog,lang]);
 useEffect(()=>{document.documentElement.lang=lang==='fa'?'fa-AF':lang==='ps'?'ps-AF':'en';document.documentElement.dir=lang==='en'?'ltr':'rtl';save('language',lang);setToast('');setCopyStatus('');setError('');},[lang]);
 const [connected,setConnected]=useState(false);
 const [category,setCategory]=useState<Filter>('All');
 const [query,setQuery]=useState('');
 const [sort,setSort]=useState<Sort>('featured');
 const [onlyStock,setOnlyStock]=useState(false);
 const [favoritesOnly,setFavoritesOnly]=useState(false);
 const [cart,setCart]=useState<Cart>(()=>sanitizeCart(read('cart',{})));
 const [favorites,setFavorites]=useState<number[]>(()=>{const raw=read<unknown>('favorites',[]);return Array.isArray(raw)?raw.filter((v):v is number=>Number.isInteger(v)&&v>0):[];});
 const [detail,setDetail]=useState<Product|null>(null);
 const [drawer,setDrawer]=useState<Drawer>(null);
 const [menu,setMenu]=useState(false);
 const [toast,setToast]=useState('');
 const [copyStatus,setCopyStatus]=useState('');
 const [pending,setPending]=useState(false);
 const [confirmed,setConfirmed]=useState<{reference:string,total:number}|null>(null);
 const [error,setError]=useState('');
 const [form,setForm]=useState({name:'',phone:'',city:'',note:''});
 const [detailQty,setDetailQty]=useState(1);
 const catalogRef=useRef<HTMLElement>(null);
 const bagRef=useRef<HTMLButtonElement>(null);
 const rows=cartLines(cart,catalog.products);
 const total=cartTotal(cart,catalog.products);
 const count=rows.reduce((sum,x)=>sum+x.quantity,0);
 const canSubmit=connected&&!catalog.sample;
 const filtered=useMemo(()=>{
  const needle=query.trim().toLowerCase();
  const list=catalog.products.filter(p=>(category==='All'||p.category===category)&&(!needle||[p.name,p.category,t(p.category),p.description,...p.specs,...rawCatalog.products.filter(x=>x.id===p.id).flatMap(x=>[x.name,x.description,...x.specs])].join(' ').toLowerCase().includes(needle))&&(!onlyStock||p.stock>0)&&(!favoritesOnly||favorites.includes(p.id)));
  if(sort==='low')return list.sort((a,b)=>a.price-b.price);
  if(sort==='high')return list.sort((a,b)=>b.price-a.price);
  if(sort==='name')return list.sort((a,b)=>a.name.localeCompare(b.name,lang==='fa'?'fa-AF':lang==='ps'?'ps-AF':'en'));
  return list.sort((a,b)=>Number(b.featured)-Number(a.featured)||a.id-b.id);
 },[catalog,rawCatalog,lang,category,query,onlyStock,favoritesOnly,favorites,sort]);
 useEffect(()=>{const c=new AbortController();fetch(apiBase+'/api/catalog',{signal:c.signal,headers:{Accept:'application/json'}}).then(async r=>{
  if(!r.ok||!r.headers.get('content-type')?.includes('application/json'))return;
  const data=await r.json() as Catalog;
  if(Array.isArray(data.products)&&typeof data.sample==='boolean'&&data.products.every(p=>Number.isInteger(p.id)&&typeof p.name==='string'&&Array.isArray(p.specs)&&Number.isInteger(p.price)&&Number.isInteger(p.stock))){setCatalog(data);setConnected(true);}
 }).catch(()=>{});return()=>c.abort();},[]);
 useEffect(()=>save('cart',cart),[cart]);
 useEffect(()=>save('favorites',favorites),[favorites]);
 useEffect(()=>{if(!toast)return;const timer=window.setTimeout(()=>setToast(''),2400);return()=>window.clearTimeout(timer);},[toast]);
 useEffect(()=>{if(!drawer&&!detail&&!menu)return;const old=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{document.body.style.overflow=old;};},[drawer,detail,menu]);
 function scrollCatalog(){catalogRef.current?.scrollIntoView({behavior:'smooth',block:'start'});}
 function chooseCategory(c:Filter){setCategory(c);setFavoritesOnly(false);setQuery('');setMenu(false);scrollCatalog();}
 function browse(){setCategory('All');setQuery('');setFavoritesOnly(false);scrollCatalog();}
 function showFavorites(){setCategory('All');setQuery('');setFavoritesOnly(true);setMenu(false);scrollCatalog();}
 function toggleFavorite(id:number){setFavorites(prev=>prev.includes(id)?prev.filter(x=>x!==id):[...prev,id]);}
 function change(p:Product,n:number){setCart(prev=>{const updated={...prev};const quantity=Math.min(p.stock,99,(prev[p.id]??0)+n);if(quantity<=0)delete updated[p.id];else updated[p.id]=quantity;return updated;});}
 function add(p:Product,quantity=1){if(p.stock<1)return;change(p,quantity);setToast(p.name+' '+t('added to your bag'));setDetail(null);}
 function remove(p:Product){setCart(prev=>{const next={...prev};delete next[p.id];return next;});}
 function openBag(){setConfirmed(null);setError('');setCopyStatus('');setDrawer('cart');}
 function closeDrawer(){if(pending)return;setDrawer(null);setCopyStatus('');}
 function prepareCheckout(){setError('');setCopyStatus('');setConfirmed(null);setDrawer('checkout');}
 function orderText(){return ['*JAVED KHAZANA*',t(catalog.sample?'Sample order inquiry':'Order inquiry'),'','*'+t('Order summary')+'*',...rows.map(({product:p,quantity:q},i)=>(i+1)+'. '+p.name+'\n    '+q+' × '+money(p.price)+' = '+money(p.price*q)),'','*'+t('Estimated subtotal')+': '+money(total)+'*',t('Delivery cost: to be confirmed.'),'',t('Final availability and price must be confirmed with the store. No payment has been made.')].join('\n');}
 async function copyOrder(){try{await navigator.clipboard.writeText(orderText());setCopyStatus(t('Order summary copied.'));}catch{setCopyStatus(t('Select and copy the order summary below.'));}}
 async function submitOrder(e:React.FormEvent){e.preventDefault();if(!canSubmit||pending)return;setError('');let input;
  try{input=validateOrder({...form,items:rows.map(({product,quantity})=>({productId:product.id,quantity}))});}catch(err){setError(t(err instanceof Error?err.message:'Check your details.'));return;}
  setPending(true);
  try{const r=await fetch(apiBase+'/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(input)});const data=await r.json();if(!r.ok)throw new Error(data.error??'Could not submit inquiry.');setConfirmed({reference:data.reference,total:data.total});setCart({});setForm({name:'',phone:'',city:'',note:''});}catch(err){setError(t(err instanceof Error?err.message:'Could not submit your inquiry.'));}finally{setPending(false);}
 }
 const heading=t(favoritesOnly?'Your saved items':query.trim()?'Search results':category==='All'?'Explore all electronics':category);
 const shopNumber=whatsappNumber(catalog.whatsapp)??whatsappNumber(import.meta.env.VITE_WHATSAPP_PHONE)??DEFAULT_SHOP_WHATSAPP;
 const shopWhatsApp=whatsappLink(shopNumber,orderText());
 const whatsappLabel=t(shopNumber?'Order via WhatsApp':'Share order via WhatsApp');
 return <>
 <div className="top-strip"><div className="wrap strip-inner"><span><MapPin size={14}/> {t("Afghanistan · AFN")}</span><span>{catalog.sample?t("Sample catalog · Prices and availability are illustrative"):t("Electronics for every day")}</span><label className="language-picker"><span className="language-label">{t('Language')}</span><select aria-label={t('Language')} value={lang} onChange={e=>setLang(e.target.value as Language)}>{languages.map(l=><option key={l.code} value={l.code} lang={l.code}>{l.label}</option>)}</select></label></div></div>
 <header className="header">
  <div className="wrap header-content">
   <button className="icon-btn mobile-menu" aria-label={t("Open categories")} onClick={()=>setMenu(true)}><Menu size={25}/></button>
   <a className="brand-link" href="#home" aria-label={t("Javed Khazana home")} onClick={()=>{setCategory('All');setFavoritesOnly(false);setQuery('');}}><Brand lang={lang}/></a>
   <form className="search" role="search" onSubmit={e=>{e.preventDefault();setFavoritesOnly(false);setCategory('All');scrollCatalog();}}>
    <Search size={21}/><input type="search" aria-label={t("Search electronics")} placeholder={t("Search phones, laptops, headphones and more")} value={query} onChange={e=>{setQuery(e.target.value);setFavoritesOnly(false);setCategory('All');}}/>{query&&<button type="button" className="clear-search" aria-label={t("Clear search")} onClick={()=>setQuery('')}><X size={17}/></button>}<button className="search-button" type="submit">{t("Search")}</button>
   </form>
   <div className="header-actions"><button className="icon-btn favorites-header" aria-label={t("Saved items")} onClick={showFavorites}><Heart size={24}/><span>{t("Saved")}</span>{favorites.length>0&&<b>{favorites.length}</b>}</button><button ref={bagRef} className="bag-btn" aria-label={t('Shopping bag')+', '+count+' '+t('items')} onClick={openBag}><ShoppingBag size={23}/><span>{t("Cart")}</span><b>{count}</b></button></div>
  </div>
  <nav className="category-nav" aria-label={t("Product categories")}><div className="wrap nav-inner"><button onClick={()=>chooseCategory('All')} className={category==='All'&&!favoritesOnly?'nav-active':''}><LayoutGrid size={17}/> {t("All categories")}</button>{categories.map(c=><button key={c} className={category===c&&!favoritesOnly?'nav-active':''} onClick={()=>chooseCategory(c)}>{t(c)}</button>)}<button className="nav-end" onClick={()=>{setCategory('All');setQuery('');setFavoritesOnly(false);setSort('low');scrollCatalog();}}>{t("Shop by price")}</button></div></nav>
 </header>
 <main id="home">
  <section className="hero wrap" aria-label={t("Discover Javed Khazana")}>
   <div className="hero-copy"><div className="hero-tag"><span/> {t("YOUR EVERYDAY TECH DESTINATION")}</div><h1>{t("Technology")}<br/>{t("that moves")} <em>{t("you.")}</em></h1><p>{t("Discover electronics for work, play and everything in between. Find your next upgrade at Javed Khazana.")}</p><button className="hero-cta" onClick={browse}>{t("Explore electronics")}</button><div className="hero-meta"><span><Check size={16}/> {t("Easy product comparison")}</span><span><Check size={16}/> {t("Convenient order inquiries")}</span></div></div>
   <div className="hero-visual"><img src="/assets/hero.png" alt={t("Premium wireless headphones, smartphone and smartwatch on a dark blue studio platform")}/></div>
  </section>
  <section className="wrap category-section"><div className="section-head"><div><h2>{t("Shop by category")}</h2><p>{t("Find exactly what you need.")}</p></div><button className="text-link" onClick={browse}>{t("View all")}</button></div>
   <div className="category-grid">{categories.map(c=>{const Icon=catIcons[c];return <button key={c} className={'category-card '+(category===c?'selected':'')} onClick={()=>chooseCategory(c)}><span className="category-icon"><Icon size={27} strokeWidth={1.7}/></span><span className="category-title">{t(c)}</span><span className="category-count">{catalog.products.filter(p=>p.category===c).length} {t("items")}</span></button>;})}</div>
  </section>
  <section className="wrap catalog" ref={catalogRef} id="products">
   <div className="section-head catalog-heading"><div><div className="section-kicker">{favoritesOnly?t("YOUR COLLECTION"):t("SHOP THE CATALOG")}</div><h2>{heading}</h2><p>{query.trim()?t('Results for')+' “'+query.trim()+'”':catalog.sample?t("Explore our sample products and estimated prices."):t("Find your next favorite device.")}</p></div><div className="result-count">{filtered.length} {filtered.length===1?t("product"):t("products")}</div></div>
   <div className="catalog-toolbar"><div className="pills" aria-label={t("Filter categories")}><button className={category==='All'&&!favoritesOnly?'pill active':'pill'} onClick={()=>{setCategory('All');setFavoritesOnly(false);}}>{t("All")}</button>{categories.map(c=><button key={c} className={category===c&&!favoritesOnly?'pill active':'pill'} onClick={()=>{setCategory(c);setFavoritesOnly(false);}}>{t(c)}</button>)}</div><div className="sort-controls"><label className="stock-control"><input type="checkbox" checked={onlyStock} onChange={e=>setOnlyStock(e.target.checked)}/> {t("In stock")}</label><label className="sort"><SlidersHorizontal size={17}/><select aria-label={t("Sort products")} value={sort} onChange={e=>setSort(e.target.value as Sort)}><option value="featured">{t("Featured")}</option><option value="low">{t("Price: low to high")}</option><option value="high">{t("Price: high to low")}</option><option value="name">{t("Name: A–Z")}</option></select></label></div></div>
   {filtered.length>0?<div className="product-grid">{filtered.map(p=><article className="product-card" key={p.id}><div className="product-media"><button className="image-btn" aria-label={t('View')+' '+p.name} onClick={()=>{setDetailQty(1);setDetail(p);}}><ProductImage product={p}/></button>{p.featured&&<span className="featured">{t("Featured")}</span>}<button className={'wish-btn '+(favorites.includes(p.id)?'wished':'')} aria-label={t(favorites.includes(p.id)?'Remove from saved:':'Save')+' '+p.name} aria-pressed={favorites.includes(p.id)} onClick={()=>toggleFavorite(p.id)}><Heart size={20} fill={favorites.includes(p.id)?'currentColor':'none'}/></button></div><div className="product-body"><span className="product-category">{t(p.category)}</span><button className="product-name" onClick={()=>{setDetailQty(1);setDetail(p);}}>{p.name}</button><p className="spec-preview">{p.specs.slice(0,2).join(' · ')}</p><div className="product-stock"><span className={p.stock>0?'stock-dot':'stock-dot out'}/>{p.stock>0?(catalog.sample?t("Sample item"):t("In stock")):t("Out of stock")}</div><div className="product-bottom"><strong>{money(p.price)}</strong><button className="add-btn" disabled={p.stock===0||(cart[p.id]??0)>=Math.min(99,p.stock)} aria-label={t('Add to cart')+': '+p.name} onClick={()=>add(p)}><ShoppingCart size={19}/><span>{t("Add")}</span></button></div></div></article>)}</div>:<div className="empty"><Inbox size={42}/><h3>{favoritesOnly?t("No saved items yet"):t("No matching products")}</h3><p>{favoritesOnly?t("Tap the heart on any product to save it for later."):t("Try another search or clear your filters.")}</p><button className="primary" onClick={()=>{setOnlyStock(false);browse();}}>{t("Browse all products")}</button></div>}
  </section>
  <section className="wrap service-strip"><div><span className="service-icon"><Package size={24}/></span><div><h3>{t("Product information")}</h3><p>{t("Compare features and specifications.")}</p></div></div><div><span className="service-icon"><ShieldCheck size={24}/></span><div><h3>{t("Clear price estimates")}</h3><p>{t("Review your total before an inquiry.")}</p></div></div><div><span className="service-icon"><MessageCircle size={24}/></span><div><h3>{t("Order inquiries")}</h3><p>{t("Prepare an order summary in seconds.")}</p></div></div></section>
 </main>
 <footer><div className="wrap footer-inner"><div><Brand lang={lang}/><p>{t("Electronics for your connected life.")}</p></div><div className="footer-links"><button onClick={browse}>{t("All products")}</button><button onClick={showFavorites}>{t("Saved items")}</button><button onClick={openBag}>{t("Shopping cart")}</button>{shopNumber&&<a className="whatsapp-contact" href={whatsappLink(shopNumber,t("Hello Javed Khazana, I have a question."))} target="_blank" rel="noopener noreferrer"><MessageCircle size={17}/>{t("Chat on WhatsApp")}</a>}</div><div className="footer-info"><div>{t("Javed Khazana · Afghanistan")}</div><p>{catalog.sample?t("Demonstration storefront. Business contact, delivery and warranty details are not yet confirmed."):t("Contact the store to confirm delivery and warranty terms.")}</p></div></div><div className="wrap footer-bottom">© {new Date().getFullYear()} Javed Khazana</div></footer>

 <Modal open={menu} close={()=>setMenu(false)} label={t("All categories")} drawer><div className="drawer-head"><h2>{t("Shop by category")}</h2><button className="icon-btn" onClick={()=>setMenu(false)} aria-label={t("Close categories")}><X/></button></div><div className="menu-list"><button onClick={()=>chooseCategory('All')}><LayoutGrid/> {t("All products")}</button>{categories.map(c=>{const Icon=catIcons[c];return <button key={c} onClick={()=>chooseCategory(c)}><Icon/> {t(c)}</button>;})}<button onClick={showFavorites}><Heart/> {t("Saved items")}</button></div></Modal>
 <Modal open={detail!==null} close={()=>setDetail(null)} label={t("Product details")}>{detail&&<><button className="modal-close icon-btn" aria-label={t("Close product details")} onClick={()=>setDetail(null)}><X/></button><div className="detail-grid"><div className="detail-media"><ProductImage product={detail}/></div><div className="detail-body"><span className="product-category">{t(detail.category)}</span><h2>{detail.name}</h2><p>{detail.description}</p><strong className="detail-price">{money(detail.price)}</strong><span className="detail-stock">{catalog.sample?t("Sample specification and price"):detail.stock>0?t("In stock"):t("Out of stock")}</span><h3>{t("Specifications")}</h3><ul>{detail.specs.map(s=><li key={s}><Check size={16}/>{s}</li>)}</ul><div className="detail-actions"><div className="quantity"><button aria-label={t("Decrease quantity")} onClick={()=>setDetailQty(q=>Math.max(1,q-1))} disabled={detailQty<=1}><Minus size={17}/></button><span>{detailQty}</span><button aria-label={t("Increase quantity")} onClick={()=>setDetailQty(q=>Math.min(detail.stock,99,q+1))} disabled={detailQty>=detail.stock}><Plus size={17}/></button></div><button className="primary" disabled={detail.stock===0||(cart[detail.id]??0)>=Math.min(99,detail.stock)} onClick={()=>add(detail,detailQty)}><ShoppingBag size={19}/> {t("Add to cart")}</button><button className={'outline icon-btn '+(favorites.includes(detail.id)?'wished':'')} aria-label={t("Toggle saved item")} aria-pressed={favorites.includes(detail.id)} onClick={()=>toggleFavorite(detail.id)}><Heart size={21} fill={favorites.includes(detail.id)?'currentColor':'none'}/></button></div></div></div></>}</Modal>
 <Modal open={drawer!==null} close={closeDrawer} label={drawer==='checkout'?t("Order inquiry"):t("Shopping cart")} drawer>
  <div className="drawer-head"><div>{drawer==='checkout'&&!confirmed&&<button className="icon-btn" aria-label={t("Back to cart")} onClick={()=>setDrawer('cart')} disabled={pending}>{t("Back")}</button>}<h2>{drawer==='checkout'?t("Order inquiry"):t("Shopping cart")} {drawer==='cart'&&<span>({count})</span>}</h2></div><button className="icon-btn" onClick={closeDrawer} disabled={pending} aria-label={t("Close shopping cart")}><X/></button></div>
  {drawer==='cart'?<><div className="cart-list">{rows.length?rows.map(({product:p,quantity:q})=><div className="cart-item" key={p.id}><div className="cart-img"><ProductImage product={p}/></div><div className="cart-item-body"><h3>{p.name}</h3><p>{money(p.price)}</p><div className="quantity"><button onClick={()=>change(p,-1)} aria-label={t("Decrease quantity")}><Minus size={15}/></button><span>{q}</span><button onClick={()=>change(p,1)} aria-label={t("Increase quantity")} disabled={q>=Math.min(99,p.stock)}><Plus size={15}/></button></div></div><div className="item-right"><strong>{money(p.price*q)}</strong><button className="icon-btn" aria-label={t('Remove')+' '+p.name} onClick={()=>remove(p)}><Trash2 size={18}/></button></div></div>):<div className="empty"><ShoppingBag size={43}/><h3>{t("Your cart is empty")}</h3><p>{t("Find your next favorite electronics.")}</p><button className="primary" onClick={()=>{closeDrawer();browse();}}>{t("Continue shopping")}</button></div>}</div>{rows.length>0&&<div className="drawer-bottom"><div className="total"><span>{t("Subtotal")}</span><strong>{money(total)}</strong></div><p className="muted">{t("Delivery and final availability to be confirmed.")}</p><a className="whatsapp-btn wide" href={shopWhatsApp} target="_blank" rel="noopener noreferrer"><MessageCircle size={20}/>{whatsappLabel}</a>{!shopNumber&&<p className="muted whatsapp-hint">{t("Choose the shop contact in WhatsApp. The shop number is not yet configured.")}</p>}<button className="outline wide" onClick={prepareCheckout}>{t("Continue to order inquiry")}</button><button className="outline wide" onClick={closeDrawer}>{t("Continue shopping")}</button></div>}</>:confirmed?<div className="empty"><span className="success-icon"><Check size={32}/></span><h3>{t("Inquiry received")}</h3><p>{t("Reference:")} <strong>{confirmed.reference}</strong></p><p>{t("Estimated total:")} {money(confirmed.total)}. {t('No payment was taken.')}</p><button className="primary" onClick={()=>{closeDrawer();browse();}}>{t("Continue shopping")}</button></div>:<div className="checkout-body"><div className="checkout-summary"><h3>{t("Order summary")}</h3>{rows.map(({product:p,quantity:q})=><div key={p.id} className="summary-line"><span>{q} × {p.name}</span><strong>{money(p.price*q)}</strong></div>)}<div className="total"><span>{t("Estimated subtotal")}</span><strong>{money(total)}</strong></div><p className="muted">{t("Delivery fees and payment arrangements are not included.")}</p></div>
  {canSubmit?<form className="checkout-form" onSubmit={submitOrder}><h3>{t("Contact details")}</h3><label>{t("Full name")}<input required maxLength={100} autoComplete="name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label><label>{t("Phone number")}<input required type="tel" maxLength={25} autoComplete="tel" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/></label><label>{t("City")}<input required maxLength={100} autoComplete="address-level2" value={form.city} onChange={e=>setForm({...form,city:e.target.value})}/></label><label>{t("Order notes (optional)")}<textarea maxLength={500} rows={3} value={form.note} onChange={e=>setForm({...form,note:e.target.value})}/></label><p className="muted">{t("Your contact details will be sent to Javed Khazana to respond to this inquiry. No payment is taken.")}</p>{error&&<p role="alert" className="error">{error}</p>}<button className="primary wide" disabled={pending||!rows.length}>{pending?t("Submitting…"):t("Send order inquiry")}</button><a className="whatsapp-btn wide" href={shopWhatsApp} target="_blank" rel="noopener noreferrer"><MessageCircle size={19}/> {whatsappLabel}</a>{!shopNumber&&<p className="muted whatsapp-hint">{t("Choose the shop contact in WhatsApp. The shop number is not yet configured.")}</p>}</form>:<div className="demo-inquiry"><div className="notice"><strong>{t("Preview mode")}</strong><p>{t("This is an inquiry, not a confirmed order. You can send the sample order summary through WhatsApp or copy it.")}</p></div><textarea aria-label={t("Order summary")} readOnly rows={8} value={orderText()}/><button className="primary wide" disabled={!rows.length} onClick={copyOrder}><Copy size={19}/> {t("Copy order summary")}</button><a className="whatsapp-btn wide" href={shopWhatsApp} target="_blank" rel="noopener noreferrer"><MessageCircle size={19}/> {whatsappLabel}</a>{!shopNumber&&<p className="muted whatsapp-hint">{t("Choose the shop contact in WhatsApp. The shop number is not yet configured.")}</p>}<p className="copy-status" role="status">{copyStatus}</p></div>}</div>}
 </Modal>
 {toast&&<div className="toast" role="status"><Check size={19}/>{toast}<button onClick={openBag}>{t("View cart")}</button></div>}
 </>;
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);
