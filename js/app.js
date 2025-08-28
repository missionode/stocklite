const $ = (s,sc=document)=>sc.querySelector(s);
const $$ = (s,sc=document)=>Array.from(sc.querySelectorAll(s));
const ls = {
  get:(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch{ return d }},
  set:(k,v)=>localStorage.setItem(k,JSON.stringify(v)),
  del:(k)=>localStorage.removeItem(k)
};
const KEYS={products:'sl_products',moves:'sl_moves',prefs:'sl_prefs',backup:'sl_backup_autoname',ver:'sl_version'};
const VERSION='1.0.0';
let BRAND={brandName:'StockLite',tagline:'',primary:'#10b981',secondary:'#0ea5e9',accent:'#f59e0b',logoWithName:'assets/logoipsum-395.svg',logoMark:'assets/logoipsum-396.svg',pages:{}};

async function loadBranding(){
  try{
    const res=await fetch('assets/branding.json',{cache:'no-store'});
    const json=await res.json();
    BRAND=Object.assign(BRAND,json);
    document.documentElement.style.setProperty('--brand-primary',BRAND.primary);
    document.documentElement.style.setProperty('--brand-secondary',BRAND.secondary);
    document.documentElement.style.setProperty('--brand-accent',BRAND.accent);
    bindBranding();
    await colorizeLogos();
  }catch(e){console.warn('Branding load failed',e)}
}

function bindBranding(){
  $$('[data-bind="brand"]').forEach(n=>n.textContent=BRAND.brandName);
  $$('[data-bind="tagline"]').forEach(n=>n.textContent=BRAND.tagline||'');
  $$('[data-bind="phone"]').forEach(n=>n.textContent=BRAND.phone||'');
  $$('[data-bind="email"]').forEach(n=>n.textContent=BRAND.email||'');
  $$('[data-bind="address"]').forEach(n=>n.textContent=BRAND.address||'');
  $$('[data-page-title]').forEach(n=>{
    const key=n.getAttribute('data-page-title');
    n.textContent=(BRAND.pages&&BRAND.pages[key])||n.textContent;
  });
}

async function colorizeLogos(){
  const targets=[...$$('.logo-full'),...$$('.logo-mark')];
  await Promise.all(targets.map(async slot=>{
    const isFull=slot.classList.contains('logo-full');
    const url=isFull?BRAND.logoWithName:BRAND.logoMark;
    try{
      const svg=await (await fetch(url,{cache:'no-store'})).text();
      const recolored=svg
        .replace(/fill="[^"]*"/g,'fill="'+BRAND.primary+'"')
        .replace(/stroke="[^"]*"/g,'stroke="'+BRAND.primary+'"');
      slot.innerHTML=recolored;
      slot.firstElementChild?.classList?.add('logo-colored');
    }catch(e){
      slot.innerHTML='<img src="'+url+'" alt="logo">';
    }
  }));
}

function getProducts(){return ls.get(KEYS.products,[])}
function setProducts(a){
  ls.set(KEYS.products,a);
  emitChange('products', a);
  autoBackup();
}
function getMoves(){return ls.get(KEYS.moves,[])}
function setMoves(a){
  ls.set(KEYS.moves,a);
  emitChange('moves', a);
  autoBackup();
}
function getPrefs(){return ls.get(KEYS.prefs,{dark:false,alerts:{whatsapp:false,sms:false},autoDownload:false})}
function setPrefs(p){
  ls.set(KEYS.prefs,p);
  applyTheme();
  emitChange('prefs', p);
}

function upsertProduct(p){
  const items=getProducts();
  const i=items.findIndex(x=>x.id===p.id);
  if(i>=0) items[i]=p; else items.push(p);
  setProducts(items);
}
function deleteProduct(id){
  setProducts(getProducts().filter(p=>p.id!==id));
}
function now(){return new Date().toISOString()}
function addMove({sku,qty,type,note}){
  const mv={id:crypto.randomUUID(),sku,qty:Number(qty||0),type,ts:now(),note:note||''};
  const items=getMoves(); items.push(mv); setMoves(items);
  return mv;
}
function qtyOf(sku){
  const m=getMoves().filter(m=>m.sku===sku);
  return m.reduce((t,m)=>t+(m.type==='IN'?m.qty:-m.qty),0);
}
function productBySKU(sku){return getProducts().find(p=>p.sku===sku)}
function lowStockList(){
  return getProducts().map(p=>({p,qty:qtyOf(p.sku)})).filter(x=>x.qty<=Number(x.p.minStock||0));
}
function deadStock(days=30){
  const cut=Date.now()-days*864e5;
  const outs=getMoves().filter(m=>m.type==='OUT');
  const recentSKU=new Set(outs.filter(m=>new Date(m.ts).getTime()>cut).map(m=>m.sku));
  return getProducts().filter(p=>!recentSKU.has(p.sku));
}
function profitSnapshot(){
  let rev=0,cost=0;
  const outs=getMoves().filter(m=>m.type==='OUT');
  for(const m of outs){
    const p=productBySKU(m.sku); if(!p) continue;
    rev+=m.qty*Number(p.sellPrice||0);
    cost+=m.qty*Number(p.unitCost||0);
  }
  return {revenue:rev,cost,profit:rev-cost};
}

function exportJSON(filename){
  const data={
    version:VERSION,
    branding:BRAND,
    products:getProducts(),
    moves:getMoves(),
    prefs:getPrefs()
  };
  const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download=filename||('stocklite-backup-'+new Date().toISOString().slice(0,10)+'.json');
  document.body.appendChild(a); a.click(); a.remove();
}
function importJSON(file,cb){
  const r=new FileReader();
  r.onload=e=>{
    try{
      const data=JSON.parse(e.target.result);
      if(Array.isArray(data.products)) setProducts(data.products);
      if(Array.isArray(data.moves)) setMoves(data.moves);
      if(data.prefs) setPrefs(Object.assign(getPrefs(),data.prefs));
      cb&&cb(true);
    }catch(err){console.error(err); cb&&cb(false)}
  };
  r.readAsText(file);
}
function autoBackup(){
  const prefs=getPrefs();
  if(prefs.autoDownload){
    const name=ls.get(KEYS.backup,'stocklite-autosave.json');
    exportJSON(name);
  }
}

function emitChange(type,payload){
  window.dispatchEvent(new CustomEvent('sl:data-changed',{detail:{type,payload}}));
}

function renderShell(active='dashboard'){
  const prefs=getPrefs();
  if(prefs.dark) document.documentElement.classList.add('dark'); else document.documentElement.classList.remove('dark');
  const header=$('#app-header'); const main=$('#app-main'); const footer=$('#app-footer');
  header.innerHTML=`
    <div class="max-w-7xl mx-auto flex items-center justify-between p-4">
      <div class="flex items-center gap-3">
        <span class="logo-mark"></span>
        <div>
          <h1 class="text-xl font-semibold" data-bind="brand">StockLite</h1>
          <p class="text-xs text-slate-500 dark:text-slate-400" data-bind="tagline"></p>
        </div>
      </div>
      <nav class="flex items-center gap-2">
        <a href="index.html" class="btn ${active==='dashboard'?'bg-emerald-50 dark:bg-emerald-950':''}">Dashboard</a>
        <a href="products.html" class="btn ${active==='products'?'bg-emerald-50 dark:bg-emerald-950':''}">Products</a>
        <a href="stock.html" class="btn ${active==='stock'?'bg-emerald-50 dark:bg-emerald-950':''}">Stock</a>
        <a href="reports.html" class="btn ${active==='reports'?'bg-emerald-50 dark:bg-emerald-950':''}">Reports</a>
        <a href="preferences.html" class="btn ${active==='prefs'?'bg-emerald-50 dark:bg-emerald-950':''}">Preferences</a>
        <a href="help.html" class="btn ${active==='help'?'bg-emerald-50 dark:bg-emerald-950':''}">Help</a>
        <a href="about.html" class="btn ${active==='about'?'bg-emerald-50 dark:bg-emerald-950':''}">About</a>
      </nav>
    </div>`;
  footer.innerHTML=`
    <div class="max-w-7xl mx-auto p-6 text-sm text-slate-500 dark:text-slate-400 flex items-center justify-between">
      <div>&copy; <span data-bind="brand">StockLite</span> • <span data-bind="address"></span> • <span data-bind="phone"></span></div>
      <div>v<span id="app-ver">${VERSION}</span></div>
    </div>`;
  loadBranding();
}
function applyTheme(){
  const prefs=getPrefs();
  if(prefs.dark) document.documentElement.classList.add('dark'); else document.documentElement.classList.remove('dark');
}
document.addEventListener('alpine:init',applyTheme);
window.StockLite={getProducts,setProducts,upsertProduct,deleteProduct,getMoves,setMoves,addMove,qtyOf,lowStockList,deadStock,profitSnapshot,exportJSON,importJSON,getPrefs,setPrefs,renderShell,loadBranding,BRAND,VERSION,productBySKU};
