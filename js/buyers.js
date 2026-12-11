(function(){
  let page=1,query='',status='',sortKey='',sortDir='asc';
  function render(){
    const items=IMSStorage.list('buyers');
    document.getElementById('content').innerHTML=`
      <div class="page-header"><div><h2>Buyer Management</h2><p>Manage customers, purchasing accounts and balances.</p></div><button class="btn btn-primary" data-add><i class="fa-solid fa-plus"></i> Add Buyer</button></div>
      <div class="stats-grid">
        ${stat('users','blue',items.length,'Total Buyers')}${stat('circle-check','green',items.filter(x=>x.status==='Active').length,'Active Buyers')}${stat('shop','purple',items.filter(x=>['Retailer','Wholesaler','Distributor'].includes(x.type)).length,'Business Buyers')}${stat('sack-dollar','orange',IMS.formatMoney(items.reduce((a,x)=>a+Number(x.totalPurchases||0),0),'USD'),'Total Purchases')}
      </div><div class="card table-card"><div class="table-toolbar"><div class="search-box"><i class="fa-solid fa-magnifying-glass"></i><input id="buyerSearch" type="search" placeholder="Search buyers..." value="${IMS.escapeHtml(query)}"></div><div class="filter-group"><select class="filter-select" id="buyerStatus"><option value="">All Statuses</option><option>Active</option><option>Inactive</option><option>Pending</option></select><button class="btn btn-outline btn-small" id="clearBuyer">Clear</button></div></div><div id="buyerTable"></div></div>`;
    document.querySelector('[data-add]').onclick=()=>form();
    document.getElementById('buyerStatus').value=status;
    document.getElementById('buyerSearch').oninput=e=>{query=e.target.value;page=1;draw()};
    document.getElementById('buyerStatus').onchange=e=>{status=e.target.value;page=1;draw()};
    document.getElementById('clearBuyer').onclick=()=>{query='';status='';render()};
    draw();
  }
  function stat(icon,cls,value,label){return `<div class="stat-card"><span class="stat-icon ${cls}"><i class="fa-solid fa-${icon}"></i></span><span class="stat-copy"><span class="stat-label">${label}</span><span class="stat-value">${value}</span></span></div>`}
  function draw(){
    let items=IMSStorage.list('buyers').filter(x=>(!query||[x.id,x.name,x.contact,x.email,x.city,x.type].join(' ').toLowerCase().includes(query.toLowerCase()))&&(!status||x.status===status));
    if(sortKey) items=IMS.sortRows(items,sortKey,sortDir);
    const size=8,max=Math.max(1,Math.ceil(items.length/size));page=Math.min(page,max);items=items.slice((page-1)*size,page*size);
    document.getElementById('buyerTable').innerHTML=`<div class="table-wrap"><table><thead><tr><th data-sort="name">Buyer</th><th data-sort="contact">Contact</th><th data-sort="type">Type</th><th data-sort="totalPurchases">Total Purchases</th><th data-sort="outstanding">Balance</th><th data-sort="status">Status</th><th>Actions</th></tr></thead><tbody>${items.length?items.map(row=>`<tr><td><div class="row-primary">${IMS.escapeHtml(row.name)}</div><div class="row-secondary">${row.id}</div></td><td><div>${IMS.escapeHtml(row.contact)}</div><div class="row-secondary">${IMS.escapeHtml(row.email)}</div></td><td><span class="badge neutral">${IMS.escapeHtml(row.type)}</span></td><td>${IMS.formatMoney(row.totalPurchases)}</td><td>${IMS.formatMoney(row.outstanding)}</td><td>${IMS.statusBadge(row.status)}</td><td><div class="action-menu"><button class="icon-action" title="View" data-view="${row.id}"><i class="fa-solid fa-eye"></i></button><button class="icon-action" title="Edit" data-edit="${row.id}"><i class="fa-solid fa-pen"></i></button><button class="icon-action danger" title="Delete" data-delete="${row.id}"><i class="fa-solid fa-trash"></i></button></div></td></tr>`).join(''):'<tr><td colspan="7"><div class="empty-state"><i class="fa-solid fa-users"></i><h3>No buyers found</h3></div></td></tr>'}</tbody></table></div><div class="pagination"><span>${items.length} buyers on this page</span><div class="pagination-controls">${Array.from({length:max},(_,i)=>`<button class="page-btn ${i+1===page?'active':''}" data-page="${i+1}">${i+1}</button>`).join('')}</div></div>`;
    document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>{page=Number(b.dataset.page);draw()});
    document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>view(b.dataset.view));
    document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>form(b.dataset.edit));
    document.querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>remove(b.dataset.delete));
    document.querySelectorAll('[data-sort]').forEach(b=>b.onclick=()=>{sortDir=sortKey===b.dataset.sort&&sortDir==='asc'?'desc':'asc';sortKey=b.dataset.sort;page=1;draw()});
  }
  function form(id){
    const row=id?IMSStorage.list('buyers').find(x=>x.id===id):null;
    IMS.openModal(row?'Edit Buyer':'Add Buyer',`<form id="buyerForm"><div class="form-grid">
      ${field('Buyer / Company Name','name',row?.name||'',true)}${field('Contact Person','contact',row?.contact||'',true)}
      ${field('Phone Number','phone',row?.phone||'',true)}${field('Email Address','email',row?.email||'',true,'email')}
      ${field('Business Address','address',row?.address||'',true,'text','full')}${field('City','city',row?.city||'',true)}${field('Country','country',row?.country||'',true)}
      ${select('Buyer Type','type',['Individual','Retailer','Wholesaler','Company','Distributor'],row?.type||'Company')}
      ${select('Buyer Status','status',['Active','Inactive','Pending'],row?.status||'Active')}
      ${field('Registration Date','createdAt',row?.createdAt||new Date().toISOString().slice(0,10),true,'date')}
      ${field('Outstanding Balance','outstanding',row?.outstanding||0,true,'number')}${textarea('Notes','notes',row?.notes||'')}
    </div><div class="modal-footer"><button type="button" class="btn btn-outline" id="cancelBuyer">Cancel</button><button type="submit" class="btn btn-primary">${row?'Save Changes':'Add Buyer'}</button></div></form>`);
    document.getElementById('cancelBuyer').onclick=IMS.closeModal;
    document.getElementById('buyerForm').onsubmit=e=>{e.preventDefault();if(!e.target.checkValidity())return;const data=Object.fromEntries(new FormData(e.target));const items=IMSStorage.list('buyers');if(row){const saved=items.find(x=>x.id===row.id);Object.assign(saved,data,{outstanding:Number(data.outstanding)});IMSStorage.save('buyers',items);IMS.toast('Buyer updated successfully');IMS.activity('Buyer updated',saved.name,'pen')}else{items.push({...data,id:IMS.nextId('BUY',items),totalPurchases:0,outstanding:Number(data.outstanding)});IMSStorage.save('buyers',items);IMS.toast('Buyer added successfully');IMS.activity('Buyer added',data.name,'user-plus')}IMS.closeModal();render()};
  }
  function view(id){
    const row=IMSStorage.list('buyers').find(x=>x.id===id),tx=IMSStorage.list('transactions').filter(t=>t.buyerId===id),purchases=IMSStorage.list('purchases').filter(p=>p.buyerId===id),products=IMSStorage.list('products');
    IMS.openModal(row.name,`<div class="detail-grid">${detail('Buyer ID',row.id)}${detail('Status',IMS.statusBadge(row.status))}${detail('Contact',row.contact)}${detail('Phone',row.phone)}${detail('Email',row.email)}${detail('Buyer Type',row.type)}${detail('Address',`${row.address}, ${row.city}, ${row.country}`)}${detail('Outstanding',IMS.formatMoney(row.outstanding))}</div><h3 style="margin:18px 0 8px">Purchase History</h3><div class="table-wrap"><table class="mini-table"><thead><tr><th>Reference</th><th>Product</th><th>Quantity</th><th>Total</th><th>Date</th></tr></thead><tbody>${purchases.length?purchases.map(p=>`<tr><td>${p.id}</td><td>${IMS.escapeHtml(products.find(x=>x.id===p.productId)?.name||'Unknown')}</td><td>${p.quantity}</td><td>${IMS.formatMoney(p.amount)}</td><td>${IMS.formatDate(p.date)}</td></tr>`).join(''):(tx.length?tx.map(t=>`<tr><td>${t.reference}</td><td>${IMS.escapeHtml(products.find(x=>x.id===t.productId)?.name||'Unknown')}</td><td>${t.quantity}</td><td>-</td><td>${IMS.formatDate(t.date)}</td></tr>`).join(''):'<tr><td colspan="5">No purchase history</td></tr>')}</tbody></table></div>`);
  }
  function remove(id){const row=IMSStorage.list('buyers').find(x=>x.id===id);IMS.confirmDialog('Delete Buyer','Are you sure you want to delete this buyer? Historical stock-out transactions and purchase records will be preserved.',()=>{IMSStorage.save('transactions',IMSStorage.list('transactions').map(t=>t.buyerId===id?{...t,buyerId:''}:t));IMSStorage.save('purchases',IMSStorage.list('purchases').map(p=>p.buyerId===id?{...p,buyerId:''}:p));IMSStorage.save('buyers',IMSStorage.list('buyers').filter(x=>x.id!==id));IMS.toast('Buyer deleted successfully');IMS.activity('Buyer deleted',row.name,'trash');render()})}
  function field(l,n,v,r=false,t='text',c=''){return `<div class="form-field ${c}"><label>${l}</label><input name="${n}" type="${t}" value="${IMS.escapeHtml(v)}" ${r?'required':''}></div>`}
  function select(l,n,o,v){return `<div class="form-field"><label>${l}</label><select name="${n}">${o.map(x=>`<option ${x===v?'selected':''}>${x}</option>`).join('')}</select></div>`}
  function textarea(l,n,v){return `<div class="form-field full"><label>${l}</label><textarea name="${n}">${IMS.escapeHtml(v)}</textarea></div>`}
  function detail(l,v){return `<div class="detail-item"><label>${l}</label><strong>${v}</strong></div>`}
  IMS.register('buyers',{render,search:q=>{query=q;render()}});
})();
