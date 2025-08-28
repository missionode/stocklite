document.addEventListener('DOMContentLoaded',()=>{
  renderShell('help'); loadBranding();
  document.querySelectorAll('[data-acc]').forEach(btn=>{
    btn.addEventListener('click',()=>{
      const panel=btn.nextElementSibling;
      const open=panel.classList.contains('hidden')===false;
      document.querySelectorAll('#faqs [data-acc] + div').forEach(p=>p.classList.add('hidden'));
      document.querySelectorAll('#faqs [data-acc] .i').forEach(i=>i.textContent='+');
      if(!open){ panel.classList.remove('hidden'); btn.querySelector('.i').textContent='–'; }
    });
  });
});
