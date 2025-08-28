document.addEventListener('DOMContentLoaded',()=>{
  renderShell('products'); loadBranding(); draw();
  document.getElementById('btn-add-product').addEventListener('click',()=>openForm());
  document.getElementById('product-form').addEventListener('submit',saveForm);
  document.getElementById('search').addEventListener('input',draw);
  window.addEventListener('sl:data-changed',e=>{ if(e.detail.type==='products') draw() });
  document.getElementById('product-dialog').addEventListener('close',()=>document.getElementById('product-form').reset());
});
function draw(){
  const q=(document.getElementById('search').value||'').toLowerCase();
  const list=StockLite.getProducts();
  const filtered=list.filter(p=>{
    return [p.name,p.sku,p.category,p.supplier].some(x=>(x||'').toLowerCase().includes(q));
  });
  const rows=filtered.map(p=>{
    const qty=StockLite.qtyOf(p.sku);
    return `<tr class="border-b border-slate-100 dark:border-slate-800">
      <td class="p-2">${p.name}</td>
      <td class="p-2">${p.sku}</td>
      <td class="p-2">${p.category||''}</td>
      <td class="p-2">${p.supplier||''}</td>
      <td class="p-2 text-right">${p.unitCost||0}</td>
      <td class="p-2 text-right">${p.sellPrice||0}</td>
      <td class="p-2 text-right">${p.minStock||0}</td>
      <td class="p-2 text-right">${qty}</td>
      <td class="p-2 flex gap-2 justify-end">
        <button class="btn" onclick='openForm(${JSON.stringify(p).replace(/'/g,"&#39;")})'>Edit</button>
        <button class="btn" onclick='del("${p.id}")'>Delete</button>
      </td>
    </tr>`;
  }).join('');
  const tbody=document.getElementById('tbody');
  if(rows){
    tbody.innerHTML=rows;
  }else{
    const msg = list.length===0 ? 'No products yet.' : 'No products match your search.';
    tbody.innerHTML=`<tr><td colspan="9" class="p-6 text-center text-slate-500">${msg}</td></tr>`;
  }
}
function openForm(p){
  const dlg=document.getElementById('product-dialog'); dlg.showModal();
  document.getElementById('pid').value=p?.id||'';
  document.getElementById('pname').value=p?.name||'';
  document.getElementById('psku').value=p?.sku||'';
  document.getElementById('pcat').value=p?.category||'';
  document.getElementById('psup').value=p?.supplier||'';
  document.getElementById('pcost').value=p?.unitCost||'';
  document.getElementById('pprice').value=p?.sellPrice||'';
  document.getElementById('pmin').value=p?.minStock||'';
  document.getElementById('pexp').value=p?.expiry||'';
}
function saveForm(e){
  e.preventDefault();
  const p={
    id: document.getElementById('pid').value || crypto.randomUUID(),
    name: document.getElementById('pname').value.trim(),
    sku: document.getElementById('psku').value.trim(),
    category: document.getElementById('pcat').value.trim(),
    supplier: document.getElementById('psup').value.trim(),
    unitCost: Number(document.getElementById('pcost').value||0),
    sellPrice: Number(document.getElementById('pprice').value||0),
    minStock: Number(document.getElementById('pmin').value||0),
    expiry: document.getElementById('pexp').value||null
  };
  if(!p.name||!p.sku){alert('Name and SKU are required');return;}
  StockLite.upsertProduct(p);
  document.getElementById('search').value='';
  document.getElementById('product-dialog').close();
  draw();
}
function del(id){
  if(confirm('Delete this product?')){StockLite.deleteProduct(id); draw();}
}
