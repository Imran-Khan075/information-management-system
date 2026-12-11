(function () {
  const modules = {};
  const state = {page:'dashboard', query:'', modal:null};
  const titleMap = {dashboard:'Dashboard',suppliers:'Supplier Information',buyers:'Buyer Information',inventory:'Inventory Information',products:'Products Information',reports:'Reports & Analytics',settings:'Settings'};

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]));
  }
  function formatMoney(value) { return new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(Number(value)||0); }
  function formatDate(value) { if(!value) return '-'; return new Date(value.length===10 ? `${value}T12:00:00` : value).toLocaleDateString('en-US',{month:'short',day:'2-digit',year:'numeric'}); }
  function statusBadge(status) {
    const s=String(status||'');
    const cls=['Active','In Stock','Completed','Good'].includes(s)?'success':['Low Stock','Pending','Inactive'].includes(s)?'warning':['Out of Stock','Discontinued','Failed','Cancelled'].includes(s)?'danger':'neutral';
    return `<span class="badge ${cls}">${escapeHtml(s)}</span>`;
  }
  function getStockStatus(quantity,reorder) { if(Number(quantity)<=0) return 'Out of Stock'; if(Number(quantity)<=Number(reorder)) return 'Low Stock'; return 'In Stock'; }
  function syncInventoryStatus() {
    const inv=IMSStorage.list('inventory').map(row=>({...row,status:getStockStatus(row.quantity,row.reorderLevel)}));
    IMSStorage.save('inventory',inv);
  }
  function toast(message,type='success') {
    const stack=document.getElementById('toastStack');
    const icon=type==='error'?'circle-exclamation':type==='warning'?'triangle-exclamation':'circle-check';
    const el=document.createElement('div');
    el.className=`toast ${type==='success'?'':type}`;
    el.innerHTML=`<i class="fa-solid fa-${icon}"></i><span>${escapeHtml(message)}</span>`;
    stack.appendChild(el); setTimeout(()=>el.remove(),3500);
  }
  function openModal(title,html) {
    document.getElementById('modalTitle').textContent=title;
    document.getElementById('modalBody').innerHTML=html;
    document.getElementById('modalBackdrop').hidden=false;
  }
  function closeModal(){ document.getElementById('modalBackdrop').hidden=true; document.getElementById('modalBody').innerHTML=''; }
  function confirmDialog(title,message,onConfirm) {
    openModal(title,`<p>${escapeHtml(message)}</p><div class="modal-footer"><button type="button" class="btn btn-outline" data-modal-cancel>Cancel</button><button type="button" class="btn btn-danger" id="confirmAction">Delete</button></div>`);
    document.querySelector('[data-modal-cancel]').onclick=closeModal;
    document.getElementById('confirmAction').onclick=()=>{closeModal();onConfirm();};
  }
  function activity(text,detail,icon='circle') {
    const items=IMSStorage.list('activities');
    items.unshift({text,detail,time:'Just now',icon,type:'info'});
    IMSStorage.save('activities',items.slice(0,30));
  }
  function register(name,api){modules[name]=api;}
  function navigate(page) {
    if(!titleMap[page]) page='dashboard';
    state.page=page;
    document.querySelectorAll('.nav-item').forEach(a=>a.classList.toggle('active',a.dataset.page===page));
    document.getElementById('pageTitle').textContent=titleMap[page];
    document.getElementById('breadcrumb').innerHTML=`Home <span>/</span> ${escapeHtml(titleMap[page])}`;
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebarOverlay').classList.remove('open');
    history.replaceState(null,'',`#${page}`);
    syncInventoryStatus();
    if(modules[page]) modules[page].render();
  }
  function downloadCsv(filename,columns,rows) {
    const escape=v=>`"${String(v??'').replace(/"/g,'""')}"`;
    const csv=[columns.map(c=>escape(c.label)).join(','),...rows.map(r=>columns.map(c=>escape(typeof c.value==='function'?c.value(r):r[c.value])).join(','))].join('\n');
    const blob=new Blob([csv],{type:'text/csv;charset=utf-8'});
    const url=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=url;a.download=filename;a.click();URL.revokeObjectURL(url);
  }
  function nextId(prefix, items) {
    const start = {SUP:1001,BUY:2001,PRD:3001,INV:4001,TXN:5001,PUR:6001}[prefix] || 1;
    const numbers = items.map(item => Number(String(item.id || '').replace(/^\D+/, ''))).filter(Number.isFinite);
    let number = Math.max(start - 1, ...numbers) + 1;
    while (items.some(item => item.id === `${prefix}-${number}`)) number++;
    return `${prefix}-${number}`;
  }
  function sortRows(items, key, direction) {
    const dir = direction === 'desc' ? -1 : 1;
    return [...items].sort((a,b) => {
      const an = Number(a[key]);
      const bn = Number(b[key]);
      if (key !== 'name' && key !== 'contact' && key !== 'city' && key !== 'status' && key !== 'type' && key !== 'sku' && key !== 'category' && key !== 'warehouse' && key !== 'createdAt' && Number.isFinite(an) && Number.isFinite(bn)) {
        if (an === bn) return 0;
        return an < bn ? -dir : dir;
      }
      const av = String(a[key] ?? '').toLowerCase();
      const bv = String(b[key] ?? '').toLowerCase();
      if (av === bv) return 0;
      return av < bv ? -dir : dir;
    });
  }
  function setProfile() {
    const s=IMSStorage.get(IMSStorage.KEYS.settings,{});
    document.getElementById('adminName').textContent=s.adminName||'Alex Morgan';
    document.getElementById('adminRole').textContent=s.adminRole||'Administrator';
    const initials=(s.adminName||'Alex Morgan').split(' ').map(x=>x[0]).slice(0,2).join('').toUpperCase();
    document.getElementById('adminAvatar').textContent=initials;
  }
  function init() {
    IMSData.initialize(); syncInventoryStatus(); setProfile();
    document.querySelectorAll('[data-page]').forEach(el=>el.addEventListener('click',e=>{e.preventDefault();navigate(el.dataset.page);}));
    document.getElementById('menuToggle').onclick=()=>{document.getElementById('sidebar').classList.add('open');document.getElementById('sidebarOverlay').classList.add('open')};
    document.getElementById('sidebarClose').onclick=document.getElementById('sidebarOverlay').onclick=()=>{document.getElementById('sidebar').classList.remove('open');document.getElementById('sidebarOverlay').classList.remove('open')};
    document.getElementById('modalClose').onclick=closeModal;
    document.getElementById('modalBackdrop').addEventListener('click',e=>{if(e.target.id==='modalBackdrop')closeModal()});
    document.getElementById('logoutButton').onclick=()=>toast('Demo session remains local to this browser','warning');
    document.getElementById('notificationButton').onclick=()=>toast(`${IMSStorage.list('inventory').filter(i=>getStockStatus(i.quantity,i.reorderLevel)!=='In Stock').length} inventory alerts require attention`,'warning');
    document.getElementById('globalSearch').addEventListener('keydown',e=>{
      if(e.key==='Enter'){state.query=e.target.value.trim();navigate(state.page);if(modules[state.page]?.search)modules[state.page].search(state.query);}
    });
    navigate(location.hash.slice(1)||'dashboard');
  }
  window.IMS={
    escapeHtml,formatMoney,formatDate,statusBadge,getStockStatus,syncInventoryStatus,toast,openModal,closeModal,
    confirmDialog,activity,register,navigate,downloadCsv,nextId,sortRows,setProfile,state
  };
  window.addEventListener('DOMContentLoaded',init);
})();
