(function(){
  let page=1,query='',status='',location='',sortKey='',sortDir='asc';
  function render(){
    const items=IMSStorage.list('suppliers');
    const active=items.filter(x=>x.status==='Active').length;
    document.getElementById('content').innerHTML=`
      <div class="page-header"><div><h2>Supplier Management</h2><p>Manage supplier records and company relationships.</p></div><button class="btn btn-primary" data-add><i class="fa-solid fa-plus"></i> Add Supplier</button></div>
      <div class="stats-grid">${[
        ['Building','blue',items.length,'Total Suppliers'],['Circle Check','green',active,'Active Suppliers'],['Pause','orange',items.filter(x=>x.status==='Pending').length,'Pending Suppliers'],['Box','purple',new Set(items.map(x=>x.city)).size,'Supplier Locations']
      ].map(x=>`<div class="stat-card"><span class="stat-icon ${x[1]}"><i class="fa-solid fa-${x[0].toLowerCase().replace('circle check','circle-check').replace('pause','pause')}"></i></span><span class="stat-copy"><span class="stat-label">${x[3]}</span><span class="stat-value">${x[2]}</span></span></div>`).join('')}</div>
      <div class="card table-card"><div class="table-toolbar"><div class="search-box"><i class="fa-solid fa-magnifying-glass"></i><input id="supplierSearch" type="search" placeholder="Search suppliers..." value="${IMS.escapeHtml(query)}"></div><div class="filter-group">
        <select class="filter-select" id="supplierStatus"><option value="">All Statuses</option><option>Active</option><option>Inactive</option><option>Pending</option></select>
        <select class="filter-select" id="supplierLocation"><option value="">All Locations</option>${[...new Set(items.map(x=>x.city))].map(x=>`<option>${IMS.escapeHtml(x)}</option>`).join('')}</select>
        <button class="btn btn-outline btn-small" id="clearSupplier">Clear</button></div></div><div id="supplierTable"></div></div>`;
    document.querySelector('[data-add]').onclick=()=>form();
    document.getElementById('supplierStatus').value=status;document.getElementById('supplierLocation').value=location;
    document.getElementById('supplierSearch').oninput=e=>{query=e.target.value;page=1;draw()};
    document.getElementById('supplierStatus').onchange=e=>{status=e.target.value;page=1;draw()};
    document.getElementById('supplierLocation').onchange=e=>{location=e.target.value;page=1;draw()};
    document.getElementById('clearSupplier').onclick=()=>{query='';status='';location='';render()};
    draw();
  }
  function draw(){
    let items=IMSStorage.list('suppliers').filter(x=>(!query||[x.id,x.name,x.contact,x.email,x.city,x.country].join(' ').toLowerCase().includes(query.toLowerCase()))&&(!status||x.status===status)&&(!location||x.city===location));
    if(sortKey) items=IMS.sortRows(items,sortKey,sortDir);
    const size=8,max=Math.max(1,Math.ceil(items.length/size));page=Math.min(page,max);items=items.slice((page-1)*size,page*size);
    document.getElementById('supplierTable').innerHTML=`
      <div class="table-wrap"><table><thead><tr><th data-sort="name">Supplier</th><th data-sort="contact">Contact</th><th data-sort="city">Location</th><th data-sort="status">Status</th><th data-sort="createdAt">Registered</th><th>Actions</th></tr></thead><tbody>${items.length?items.map(row=>`<tr><td><div class="row-primary">${IMS.escapeHtml(row.name)}</div><div class="row-secondary">${row.id}</div></td><td><div>${IMS.escapeHtml(row.contact)}</div><div class="row-secondary">${IMS.escapeHtml(row.email)}</div></td><td>${IMS.escapeHtml(row.city)}, ${IMS.escapeHtml(row.country)}</td><td>${IMS.statusBadge(row.status)}</td><td>${IMS.formatDate(row.createdAt)}</td><td><div class="action-menu"><button class="icon-action" title="View" data-view="${row.id}"><i class="fa-solid fa-eye"></i></button><button class="icon-action" title="Edit" data-edit="${row.id}"><i class="fa-solid fa-pen"></i></button><button class="icon-action danger" title="Delete" data-delete="${row.id}"><i class="fa-solid fa-trash"></i></button></div></td></tr>`).join(''):`<tr><td colspan="6"><div class="empty-state"><i class="fa-solid fa-truck-field"></i><h3>No suppliers found</h3><p>Try changing the filters or add a new supplier.</p></div></td></tr>`}</tbody></table></div>
      <div class="pagination"><span>${items.length} suppliers on this page</span><div class="pagination-controls">${Array.from({length:max},(_,i)=>`<button class="page-btn ${i+1===page?'active':''}" data-page="${i+1}">${i+1}</button>`).join('')}</div></div>`;
    document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>{page=Number(b.dataset.page);draw()});
    document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>view(b.dataset.view));
    document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>form(b.dataset.edit));
    document.querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>remove(b.dataset.delete));
    document.querySelectorAll('[data-sort]').forEach(b=>b.onclick=()=>{sortDir=sortKey===b.dataset.sort&&sortDir==='asc'?'desc':'asc';sortKey=b.dataset.sort;page=1;draw()});
  }
  function form(id){
    const row=id?IMSStorage.list('suppliers').find(x=>x.id===id):null;
    IMS.openModal(row?'Edit Supplier':'Add Supplier',`<form id="supplierForm"><div class="form-grid">
      ${field('Supplier Name','name',row?.name||'',true)}${field('Contact Person','contact',row?.contact||'',true)}
      ${field('Phone Number','phone',row?.phone||'',true)}${field('Email Address','email',row?.email||'',true,'email')}
      ${field('Business Address','address',row?.address||'',true,'text','full')}
      ${field('City','city',row?.city||'',true)}${field('Country','country',row?.country||'',true)}
      ${field('Business Registration','registration',row?.registration||'',false)}${selectField('Supplier Status','status',['Active','Inactive','Pending'],row?.status||'Active')}
      ${field('Registration Date','createdAt',row?.createdAt||new Date().toISOString().slice(0,10),true,'date')}${textarea('Additional Notes','notes',row?.notes||'',false)}
    </div><div class="modal-footer"><button type="button" class="btn btn-outline" id="cancelSupplier">Cancel</button><button type="submit" class="btn btn-primary">${row?'Save Changes':'Add Supplier'}</button></div></form>`);
    document.getElementById('cancelSupplier').onclick=IMS.closeModal;
    document.getElementById('supplierForm').onsubmit=e=>{
      e.preventDefault();const data=Object.fromEntries(new FormData(e.target));if(!e.target.checkValidity())return;
      const items=IMSStorage.list('suppliers');
      if(row){const saved=items.find(x=>x.id===row.id);Object.assign(saved,data);IMSStorage.save('suppliers',items);IMS.toast('Supplier updated successfully');IMS.activity('Supplier updated',saved.name,'pen');}
      else{const newId=IMS.nextId('SUP',items);items.push({...data,id:newId});IMSStorage.save('suppliers',items);IMS.toast('Supplier added successfully');IMS.activity('Supplier added',data.name,'truck-field');}
      IMS.closeModal();render();
    };
  }
  function view(id){
    const row=IMSStorage.list('suppliers').find(x=>x.id===id),products=IMSStorage.list('products').filter(p=>p.supplierId===id);
    IMS.openModal(row.name,`<div class="detail-grid">
      ${detail('Supplier ID',row.id)}${detail('Status',IMS.statusBadge(row.status))}${detail('Contact Person',row.contact)}${detail('Phone',row.phone)}
      ${detail('Email',row.email)}${detail('Registration',row.registration||'N/A')}${detail('Address',`${row.address}, ${row.city}, ${row.country}`)}${detail('Registered',IMS.formatDate(row.createdAt))}
      ${detail('Notes',row.notes||'N/A','full')}
    </div><h3 style="margin:18px 0 8px">Associated Products (${products.length})</h3><div class="table-wrap"><table class="mini-table"><thead><tr><th>Product</th><th>SKU</th><th>Stock</th></tr></thead><tbody>${products.length?products.map(p=>{const inv=IMSStorage.list('inventory').find(i=>i.productId===p.id);return `<tr><td>${IMS.escapeHtml(p.name)}</td><td>${IMS.escapeHtml(p.sku)}</td><td>${inv?.quantity||0}</td></tr>`}).join(''):'<tr><td colspan="3">No associated products</td></tr>'}</tbody></table></div>`);
  }
  function remove(id){
    const row=IMSStorage.list('suppliers').find(x=>x.id===id),products=IMSStorage.list('products').filter(p=>p.supplierId===id);
    IMS.confirmDialog('Delete Supplier',products.length?`This supplier is associated with ${products.length} product(s). The products remain in the catalog but will need reassignment. Continue?`:'Are you sure you want to delete this supplier?',()=>{
      const products=IMSStorage.list('products').map(p=>p.supplierId===id?{...p,supplierId:''}:p);
      IMSStorage.save('products',products);
      IMSStorage.save('suppliers',IMSStorage.list('suppliers').filter(x=>x.id!==id));IMS.toast('Supplier deleted successfully');IMS.activity('Supplier deleted',row.name,'trash');render();
    });
  }
  function field(label,name,value,required=false,type='text',cls=''){return `<div class="form-field ${cls}"><label>${label}</label><input name="${name}" type="${type}" value="${IMS.escapeHtml(value)}" ${required?'required':''}></div>`}
  function textarea(label,name,value,required){return `<div class="form-field full"><label>${label}</label><textarea name="${name}" ${required?'required':''}>${IMS.escapeHtml(value)}</textarea></div>`}
  function selectField(label,name,options,value){return `<div class="form-field"><label>${label}</label><select name="${name}">${options.map(o=>`<option ${o===value?'selected':''}>${o}</option>`).join('')}</select></div>`}
  function detail(label,value,cls=''){return `<div class="detail-item ${cls==='full'?'full':''}"><label>${label}</label><strong>${value}</strong></div>`}
  IMS.register('suppliers',{render,search:q=>{query=q;render()}});
})();
