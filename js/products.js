(function(){
  let page=1,query='',category='',supplier='',status='',sortKey='',sortDir='asc';
  function render(){
    const items=IMSStorage.list('products');
    document.getElementById('content').innerHTML=`
      <div class="page-header"><div><h2>Product Catalog</h2><p>Manage products, pricing and supplier relationships.</p></div><button class="btn btn-primary" data-add><i class="fa-solid fa-plus"></i> Add Product</button></div>
      <div class="stats-grid">${stat('tags','blue',items.length,'Total Products')}${stat('circle-check','green',items.filter(x=>x.status==='Active').length,'Active Products')}${stat('boxes-stacked','purple',new Set(items.map(x=>x.category)).size,'Categories')}${stat('ban','orange',items.filter(x=>x.status==='Discontinued').length,'Discontinued')}</div>
      <div class="card table-card"><div class="table-toolbar"><div class="search-box"><i class="fa-solid fa-magnifying-glass"></i><input id="productSearch" type="search" placeholder="Search products..." value="${IMS.escapeHtml(query)}"></div><div class="filter-group">
      <select class="filter-select" id="productCategory"><option value="">All Categories</option>${['Electronics','Office Supplies','Furniture','Clothing','Food & Beverages','Hardware','General Merchandise','Other'].map(x=>`<option ${x===category?'selected':''}>${x}</option>`).join('')}</select>
      <select class="filter-select" id="productSupplier"><option value="">All Suppliers</option>${IMSStorage.list('suppliers').map(x=>`<option value="${x.id}" ${x.id===supplier?'selected':''}>${IMS.escapeHtml(x.name)}</option>`).join('')}</select>
      <select class="filter-select" id="productStatus"><option value="">All Statuses</option>${['Active','Inactive','Discontinued'].map(x=>`<option ${x===status?'selected':''}>${x}</option>`).join('')}</select><button class="btn btn-outline btn-small" id="clearProduct">Clear</button></div></div><div id="productTable"></div></div>`;
    document.querySelector('[data-add]').onclick=()=>form();
    document.getElementById('productSearch').oninput=e=>{query=e.target.value;page=1;draw()};
    document.getElementById('productCategory').onchange=e=>{category=e.target.value;page=1;draw()};
    document.getElementById('productSupplier').onchange=e=>{supplier=e.target.value;page=1;draw()};
    document.getElementById('productStatus').onchange=e=>{status=e.target.value;page=1;draw()};
    document.getElementById('clearProduct').onclick=()=>{query='';category='';supplier='';status='';render()};
    draw();
  }
  function stat(icon,cls,value,label){return `<div class="stat-card"><span class="stat-icon ${cls}"><i class="fa-solid fa-${icon}"></i></span><span class="stat-copy"><span class="stat-label">${label}</span><span class="stat-value">${value}</span></span></div>`}
  function draw(){
    let items=IMSStorage.list('products').filter(x=>(!query||[x.id,x.name,x.sku,x.barcode].join(' ').toLowerCase().includes(query.toLowerCase()))&&(!category||x.category===category)&&(!supplier||x.supplierId===supplier)&&(!status||x.status===status));
    if(sortKey) items=IMS.sortRows(items,sortKey,sortDir);
    const size=8,max=Math.max(1,Math.ceil(items.length/size));page=Math.min(page,max);items=items.slice((page-1)*size,page*size);
    document.getElementById('productTable').innerHTML=`<div class="table-wrap"><table><thead><tr><th data-sort="name">Product</th><th data-sort="sku">SKU</th><th data-sort="category">Category</th><th>Supplier</th><th data-sort="sellingPrice">Price</th><th>Stock</th><th data-sort="status">Status</th><th>Actions</th></tr></thead><tbody>${items.length?items.map(p=>{const inv=IMSStorage.list('inventory').find(i=>i.productId===p.id),sup=IMSStorage.list('suppliers').find(s=>s.id===p.supplierId);return `<tr><td><div class="row-primary">${IMS.escapeHtml(p.name)}</div><div class="row-secondary">${p.id}</div></td><td>${IMS.escapeHtml(p.sku)}</td><td><span class="badge neutral">${IMS.escapeHtml(p.category)}</span></td><td>${IMS.escapeHtml(sup?.name||'Unassigned')}</td><td><div>${IMS.formatMoney(p.sellingPrice)}</div><div class="row-secondary">Cost ${IMS.formatMoney(p.purchasePrice)}</div></td><td>${inv?`${inv.quantity} ${IMS.escapeHtml(p.unit)}`:'No inventory'}</td><td>${IMS.statusBadge(p.status)}</td><td><div class="action-menu"><button class="icon-action" title="View" data-view="${p.id}"><i class="fa-solid fa-eye"></i></button><button class="icon-action" title="Edit" data-edit="${p.id}"><i class="fa-solid fa-pen"></i></button><button class="icon-action danger" title="Delete" data-delete="${p.id}"><i class="fa-solid fa-trash"></i></button></div></td></tr>`}).join(''):'<tr><td colspan="8"><div class="empty-state"><i class="fa-solid fa-tags"></i><h3>No products found</h3></div></td></tr>'}</tbody></table></div><div class="pagination"><span>${items.length} products on this page</span><div class="pagination-controls">${Array.from({length:max},(_,i)=>`<button class="page-btn ${i+1===page?'active':''}" data-page="${i+1}">${i+1}</button>`).join('')}</div></div>`;
    document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>{page=Number(b.dataset.page);draw()});
    document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>view(b.dataset.view));
    document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>form(b.dataset.edit));
    document.querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>remove(b.dataset.delete));
    document.querySelectorAll('[data-sort]').forEach(b=>b.onclick=()=>{sortDir=sortKey===b.dataset.sort&&sortDir==='asc'?'desc':'asc';sortKey=b.dataset.sort;page=1;draw()});
  }
  function form(id){
    const row=id?IMSStorage.list('products').find(x=>x.id===id):null;
    IMS.openModal(row?'Edit Product':'Add Product',`<form id="productForm"><div class="form-grid">
      ${field('Product Name','name',row?.name||'',true)}${field('SKU','sku',row?.sku||'',true)}
      ${field('Barcode','barcode',row?.barcode||'',false)}${select('Category','category',['Electronics','Office Supplies','Furniture','Clothing','Food & Beverages','Hardware','General Merchandise','Other'],row?.category||'Electronics')}
      ${select('Associated Supplier','supplierId',IMSStorage.list('suppliers').map(s=>({value:s.id,label:s.name})),row?.supplierId||IMSStorage.list('suppliers')[0]?.id)}
      ${select('Product Status','status',['Active','Inactive','Discontinued'],row?.status||'Active')}
      ${field('Purchase Price','purchasePrice',row?.purchasePrice||'',true,'number')}${field('Selling Price','sellingPrice',row?.sellingPrice||'',true,'number')}
      ${field('Unit of Measurement','unit',row?.unit||'Piece',true)}${field('Creation Date','createdAt',row?.createdAt||new Date().toISOString().slice(0,10),true,'date')}
      ${textarea('Product Description','description',row?.description||'',true)}
    </div><div class="modal-footer"><button type="button" class="btn btn-outline" id="cancelProduct">Cancel</button><button type="submit" class="btn btn-primary">${row?'Save Changes':'Add Product'}</button></div></form>`);
    document.getElementById('cancelProduct').onclick=IMS.closeModal;
    document.getElementById('productForm').onsubmit=e=>{e.preventDefault();if(!e.target.checkValidity())return;const data=Object.fromEntries(new FormData(e.target));data.purchasePrice=Number(data.purchasePrice);data.sellingPrice=Number(data.sellingPrice);const items=IMSStorage.list('products');if(items.some(p=>p.sku.trim().toLowerCase()===data.sku.trim().toLowerCase()&&(p.id!==row?.id)))return IMS.toast('A product with this SKU already exists','error');if(row){const saved=items.find(p=>p.id===row.id);Object.assign(saved,data);IMSStorage.save('products',items);const inv=IMSStorage.list('inventory'),record=inv.find(i=>i.productId===row.id);if(record){record.purchasePrice=saved.purchasePrice;record.sellingPrice=saved.sellingPrice;IMSStorage.save('inventory',inv)}IMS.toast('Product updated successfully');IMS.activity('Product updated',saved.name,'pen')}else{const id=IMS.nextId('PRD',items);const p={...data,id,barcode:data.barcode||`8${Date.now().toString().slice(-9)}`};items.push(p);IMSStorage.save('products',items);const inv=IMSStorage.list('inventory');inv.push({id:IMS.nextId('INV',inv),productId:id,quantity:0,reorderLevel:10,warehouse:'Warehouse A',purchasePrice:p.purchasePrice,sellingPrice:p.sellingPrice,lastUpdated:new Date().toISOString().slice(0,10),status:'Out of Stock'});IMSStorage.save('inventory',inv);IMS.toast('Product added successfully');IMS.activity('Product added',p.name,'tags')}IMS.closeModal();IMS.syncInventoryStatus();render()};
  }
  function view(id){
    const p=IMSStorage.list('products').find(x=>x.id===id),s=IMSStorage.list('suppliers').find(x=>x.id===p.supplierId),inv=IMSStorage.list('inventory').find(x=>x.productId===id);
    IMS.openModal(p.name,`<div class="detail-grid">${detail('Product ID',p.id)}${detail('SKU',p.sku)}${detail('Barcode',p.barcode||'N/A')}${detail('Category',p.category)}${detail('Supplier',s?`<button class="btn btn-outline btn-small" data-supplier="${s.id}">${IMS.escapeHtml(s.name)}</button>`:'Unassigned')}${detail('Status',IMS.statusBadge(p.status))}${detail('Purchase Price',IMS.formatMoney(p.purchasePrice))}${detail('Selling Price',IMS.formatMoney(p.sellingPrice))}${detail('Available Stock',inv?.quantity??0)}${detail('Unit',p.unit)}${detail('Description',p.description||'N/A','full')}</div>`);
    document.querySelector('[data-supplier]')?.addEventListener('click',()=>{IMS.closeModal();IMS.navigate('suppliers');});
  }
  function remove(id){
    const p=IMSStorage.list('products').find(x=>x.id===id),inventory=IMSStorage.list('inventory').find(x=>x.productId===id),tx=IMSStorage.list('transactions').filter(x=>x.productId===id);
    if(tx.length||inventory)return IMS.confirmDialog('Cannot Delete Product','This product has inventory or transaction history. Historical data must be preserved.',()=>IMS.closeModal());
    IMS.confirmDialog('Delete Product','Are you sure you want to delete this product?',()=>{IMSStorage.save('products',IMSStorage.list('products').filter(x=>x.id!==id));IMSStorage.save('inventory',IMSStorage.list('inventory').filter(x=>x.productId!==id));IMS.syncInventoryStatus();IMS.toast('Product deleted successfully');IMS.activity('Product deleted',p.name,'trash');render()});
  }
  function field(l,n,v,r=false,t='text'){return `<div class="form-field"><label>${l}</label><input name="${n}" type="${t}" value="${IMS.escapeHtml(v)}" ${r?'required':''} ${t==='number'?'min="0" step="0.01"':''}></div>`}
  function textarea(l,n,v,r){return `<div class="form-field full"><label>${l}</label><textarea name="${n}" ${r?'required':''}>${IMS.escapeHtml(v)}</textarea></div>`}
  function select(l,n,o,v){const values=o.map(x=>typeof x==='string'?{value:x,label:x}:x);return `<div class="form-field"><label>${l}</label><select name="${n}">${values.map(x=>`<option value="${IMS.escapeHtml(x.value)}" ${x.value===v?'selected':''}>${IMS.escapeHtml(x.label)}</option>`).join('')}</select></div>`}
  function detail(l,v,c=''){return `<div class="detail-item ${c==='full'?'full':''}"><label>${l}</label><strong>${v}</strong></div>`}
  IMS.register('products',{render,search:q=>{query=q;render()}});
})();
