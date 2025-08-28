document.addEventListener('DOMContentLoaded',()=>{
  renderShell('reports'); loadBranding(); draw();
  document.getElementById('btn-export').addEventListener('click',()=>StockLite.exportJSON());
  window.addEventListener('sl:data-changed',()=>draw());
});
function draw(){
  const lows=StockLite.lowStockList();
  document.getElementById('low-body').innerHTML=lows.map(x=>`<tr class="border-b border-slate-100 dark:border-slate-800">
    <td class="p-2">${x.p.name}</td><td class="p-2">${x.p.sku}</td>
    <td class="p-2 text-right">${x.qty}</td><td class="p-2 text-right">${x.p.minStock||0}</td>
  </tr>`).join('') || `<tr><td colspan="4" class="p-4 text-center text-slate-500">No low-stock items.</td></tr>`;

  const dead=StockLite.deadStock(30);
  document.getElementById('dead-body').innerHTML=dead.map(p=>`<tr class="border-b border-slate-100 dark:border-slate-800">
    <td class="p-2">${p.name}</td><td class="p-2">${p.sku}</td><td class="p-2">${p.category||''}</td>
  </tr>`).join('') || `<tr><td colspan="3" class="p-4 text-center text-slate-500">No dead stock.</td></tr>`;

  const moves=StockLite.getMoves().slice().reverse();
  document.getElementById('mov-body').innerHTML=moves.map(m=>{
    const p=StockLite.productBySKU(m.sku);
    return `<tr class="border-b border-slate-100 dark:border-slate-800">
      <td class="p-2">${new Date(m.ts).toLocaleString()}</td>
      <td class="p-2">${m.type}</td>
      <td class="p-2">${m.sku}</td>
      <td class="p-2">${p?p.name:''}</td>
      <td class="p-2 text-right">${m.qty}</td>
      <td class="p-2">${m.note||''}</td>
    </tr>`
  }).join('') || `<tr><td colspan="6" class="p-4 text-center text-slate-500">No stock movement yet.</td></tr>`;

  const s=StockLite.profitSnapshot();
  document.getElementById('profit-rev').textContent=s.revenue.toFixed(2);
  document.getElementById('profit-cost').textContent=s.cost.toFixed(2);
  document.getElementById('profit-net').textContent=s.profit.toFixed(2);
}
