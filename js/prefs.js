document.addEventListener('DOMContentLoaded',()=>{
  renderShell('prefs'); loadBranding(); init();
});
function init(){
  const p=StockLite.getPrefs();
  $('#dark-toggle').checked=!!p.dark;
  $('#wa').checked=!!p.alerts?.whatsapp;
  $('#sms').checked=!!p.alerts?.sms;
  $('#auto-download').checked=!!p.autoDownload;
  $('#auto-name').value=localStorage.getItem('sl_backup_autoname')||'stocklite-autosave.json';

  $('#dark-toggle').addEventListener('change',e=>{p.dark=e.target.checked;StockLite.setPrefs(p)});
  $('#wa').addEventListener('change',e=>{p.alerts.whatsapp=e.target.checked;StockLite.setPrefs(p)});
  $('#sms').addEventListener('change',e=>{p.alerts.sms=e.target.checked;StockLite.setPrefs(p)});
  $('#auto-download').addEventListener('change',e=>{p.autoDownload=e.target.checked;StockLite.setPrefs(p)});
  $('#auto-name').addEventListener('input',e=>localStorage.setItem('sl_backup_autoname',e.target.value||'stocklite-autosave.json'));

  $('#btn-export').addEventListener('click',()=>StockLite.exportJSON($('#auto-name').value||undefined));
  $('#btn-import').addEventListener('click',()=>$('#file').click());
  $('#file').addEventListener('change',e=>{
    const f=e.target.files[0]; if(!f) return;
    StockLite.importJSON(f,(ok)=>alert(ok?'Imported successfully':'Import failed'));
  });
  $('#btn-forget').addEventListener('click',()=>{localStorage.removeItem('sl_backup_autoname'); alert('Forgot backup filename');});
}
