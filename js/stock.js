document.addEventListener('DOMContentLoaded',()=>{
  renderShell('stock'); loadBranding(); fillSKU(); bind();
  window.addEventListener('sl:data-changed',e=>{
    if(e.detail.type==='products'){ fillSKU(); refreshQty(); }
    if(e.detail.type==='moves'){ refreshQty(); }
  });
});
function fillSKU(){
  const opts=StockLite.getProducts().map(p=>`<option value="${p.sku}">${p.name} (${p.sku})</option>`).join('');
  Array.from(document.querySelectorAll('#sku-in, #sku-out')).forEach(s=>s.innerHTML=`<option value="">Select SKU</option>`+opts);
}
function bind(){
  document.getElementById('form-in').addEventListener('submit',e=>{
    e.preventDefault();
    const sku=document.getElementById('sku-in').value, qty=Number(document.getElementById('qty-in').value||0), note=document.getElementById('note-in').value;
    if(!sku||qty<=0) return alert('Choose SKU and quantity > 0');
    StockLite.addMove({sku,qty,type:'IN',note}); toast('Stock added'); document.getElementById('form-in').reset(); refreshQty();
  });
  document.getElementById('form-out').addEventListener('submit',e=>{
    e.preventDefault();
    const sku=document.getElementById('sku-out').value, qty=Number(document.getElementById('qty-out').value||0), note=document.getElementById('note-out').value;
    if(!sku||qty<=0) return alert('Choose SKU and quantity > 0');
    if(StockLite.qtyOf(sku)<qty && !confirm('Quantity exceeds current stock. Continue?')) return;
    StockLite.addMove({sku,qty,type:'OUT',note}); toast('Stock reduced'); document.getElementById('form-out').reset(); refreshQty();
  });
  Array.from(document.querySelectorAll('#sku-in,#sku-out')).forEach(el=>el.addEventListener('change',refreshQty));
}
function refreshQty(){
  const sku=document.getElementById('sku-in').value || document.getElementById('sku-out').value;
  const qty = sku ? StockLite.qtyOf(sku) : 0;
  document.getElementById('live-qty').textContent = sku ? qty : '-';
}
function toast(msg){
  const t=document.getElementById('toast'); t.textContent=msg; t.classList.remove('hidden');
  setTimeout(()=>t.classList.add('hidden'),1500);
}
