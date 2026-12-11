(function(){
  let page=1,query='',category='',status='',warehouse='',sortKey='',sortDir='asc';
  function render(){
    const inv=IMSStorage.list('inventory'),products=IMSStorage.list('products');
    const quantity=inv.reduce((a,i)=>a+Number(i.quantity),0),value=inv.reduce((a,i)=>a+Number(i.quantity)*Number(i.purchasePrice),0);
    document.getElementById('content').innerHTML=`
      <div class="page-header"><div><h2>Inventory Management</h2><p>Track stock levels, locations and inventory movements.</p></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-outline" data-add-inventory><i class="fa-solid fa-plus"></i> Add Inventory</button><button class="btn btn-outline" data-stock="out"><i class="fa-solid fa-arrow-up"></i> Stock Out</button><button class="btn btn-primary" data-stock="in"><i class="fa-solid fa-arrow-down"></i> Stock In</button></div></div>
      <div class="stats-grid">${stat('boxes-stacked','blue',inv.length,'Inventory Records')}${stat('layer-group','purple',quantity,'Total Units')}${stat('triangle-exclamation','orange',inv.filter(i=>i.status==='Low Stock').length,'Low Stock')}${stat('sack-dollar','green',IMS.formatMoney(value),'Inventory Value')}</div>
      <div class="card table-card"><div class="table-toolbar"><div class="search-box"><i class="fa-solid fa-magnifying-glass"></i><input id="inventorySearch" type="search" placeholder="Search inventory..." value="${IMS.escapeHtml(query)}"></div><div class="filter-group">
      <select class="filter-select" id="inventoryCategory"><option value="">All Categories</option>${['Electronics','Office Supplies','Furniture','Clothing','Food & Beverages','Hardware','General Merchandise','Other'].map(x=>`<option ${x===category?'selected':''}>${x}</option>`).join('')}</select>
      <select class="filter-select" id="inventoryStatus"><option value="">All Stock Status</option>${['In Stock','Low Stock','Out of Stock'].map(x=>`<option ${x===status?'selected':''}>${x}</option>`).join('')}</select>
      <select class="filter-select" id="inventoryWarehouse"><option value="">All Locations</option>${[...new Set(inv.map(i=>i.warehouse))].map(x=>`<option ${x===warehouse?'selected':''}>${IMS.escapeHtml(x)}</option>`).join('')}</select><button class="btn btn-outline btn-small" id="clearInventory">Clear</button></div></div><div id="inventoryTable"></div></div>
      <div class="card table-card" style="margin-top:16px"><div class="card-header"><h3>Recent Stock Movements</h3><button class="btn btn-outline btn-small" id="exportMovements">Export CSV</button></div><div id="movementTable"></div></div>`;
    document.querySelectorAll('[data-stock]').forEach(b=>b.onclick=()=>stockForm(b.dataset.stock));
    document.querySelector('[data-add-inventory]').onclick=()=>addInventoryForm();
    document.getElementById('inventorySearch').oninput=e=>{query=e.target.value;page=1;draw()};
    document.getElementById('inventoryCategory').onchange=e=>{category=e.target.value;page=1;draw()};
    document.getElementById('inventoryStatus').onchange=e=>{status=e.target.value;page=1;draw()};
    document.getElementById('inventoryWarehouse').onchange=e=>{warehouse=e.target.value;page=1;draw()};
    document.getElementById('clearInventory').onclick=()=>{query='';category='';status='';warehouse='';render()};
    document.getElementById('exportMovements').onclick=exportMovements;
    draw();drawMovements();
  }
  function stat(icon,cls,value,label){return `<div class="stat-card"><span class="stat-icon ${cls}"><i class="fa-solid fa-${icon}"></i></span><span class="stat-copy"><span class="stat-label">${label}</span><span class="stat-value">${value}</span></span></div>`}
  function draw(){
    const products=IMSStorage.list('products');
    let items=IMSStorage.list('inventory').filter(i=>{const p=products.find(x=>x.id===i.productId);return (!query||[i.id,i.productId,p?.name,p?.sku].join(' ').toLowerCase().includes(query.toLowerCase()))&&(!category||p?.category===category)&&(!status||i.status===status)&&(!warehouse||i.warehouse===warehouse)});
    if(sortKey==='name') items.sort((a,b)=>String(products.find(p=>p.id===a.productId)?.name||'').localeCompare(String(products.find(p=>p.id===b.productId)?.name||''))* (sortDir==='desc'?-1:1));
    else if(sortKey) items=IMS.sortRows(items,sortKey,sortDir);
    const size=8,max=Math.max(1,Math.ceil(items.length/size));page=Math.min(page,max);items=items.slice((page-1)*size,page*size);
    document.getElementById('inventoryTable').innerHTML=`<div class="table-wrap"><table><thead><tr><th data-sort="name">Product</th><th>SKU</th><th data-sort="quantity">Available</th><th data-sort="reorderLevel">Reorder Level</th><th data-sort="warehouse">Location</th><th data-sort="purchasePrice">Value</th><th data-sort="status">Status</th><th>Actions</th></tr></thead><tbody>${items.length?items.map(i=>{const p=products.find(x=>x.id===i.productId);return `<tr><td><div class="row-primary">${IMS.escapeHtml(p?.name||'Unknown')}</div><div class="row-secondary">${i.id}</div></td><td>${IMS.escapeHtml(p?.sku||'-')}</td><td><strong>${i.quantity}</strong></td><td>${i.reorderLevel}</td><td>${IMS.escapeHtml(i.warehouse)}</td><td>${IMS.formatMoney(i.quantity*i.purchasePrice)}</td><td>${IMS.statusBadge(i.status)}</td><td><div class="action-menu"><button class="icon-action" title="Adjust" data-adjust="${i.id}"><i class="fa-solid fa-sliders"></i></button><button class="icon-action" title="View" data-view="${i.id}"><i class="fa-solid fa-eye"></i></button><button class="icon-action danger" title="Delete" data-delete-inventory="${i.id}"><i class="fa-solid fa-trash"></i></button></div></td></tr>`}).join(''):'<tr><td colspan="8"><div class="empty-state"><i class="fa-solid fa-boxes-stacked"></i><h3>No inventory records found</h3></div></td></tr>'}</tbody></table></div><div class="pagination"><span>${items.length} inventory records</span><div class="pagination-controls">${Array.from({length:max},(_,i)=>`<button class="page-btn ${i+1===page?'active':''}" data-page="${i+1}">${i+1}</button>`).join('')}</div></div>`;
    document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>{page=Number(b.dataset.page);draw()});
    document.querySelectorAll('[data-adjust]').forEach(b=>b.onclick=()=>adjust(b.dataset.adjust));
    document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>view(b.dataset.view));
    document.querySelectorAll('[data-delete-inventory]').forEach(b=>b.onclick=()=>removeInventory(b.dataset.deleteInventory));
    document.querySelectorAll('[data-sort]').forEach(b=>b.onclick=()=>{sortDir=sortKey===b.dataset.sort&&sortDir==='asc'?'desc':'asc';sortKey=b.dataset.sort;page=1;draw()});
  }
  function addInventoryForm(){
    const inv=IMSStorage.list('inventory'), products=IMSStorage.list('products').filter(p=>!inv.some(i=>i.productId===p.id));
    if(!products.length) return IMS.toast('All products already have inventory records','warning');
    IMS.openModal('Add Inventory Record',`<form id="addInventoryForm"><div class="form-grid">
      <div class="form-field full"><label>Product</label><select name="productId" required><option value="">Select product</option>${products.map(p=>`<option value="${p.id}">${IMS.escapeHtml(p.name)} (${IMS.escapeHtml(p.sku)})</option>`).join('')}</select></div>
      ${field('Available Quantity','quantity','0',true,'number')}${field('Reorder Level','reorderLevel','10',true,'number')}
      ${field('Warehouse / Location','warehouse','Warehouse A',true)}${field('Purchase Price','purchasePrice','',true,'number')}
      ${field('Selling Price','sellingPrice','',true,'number')}
    </div><div class="modal-footer"><button type="button" class="btn btn-outline" id="cancelAddInventory">Cancel</button><button type="submit" class="btn btn-primary">Add Inventory</button></div></form>`);
    document.getElementById('cancelAddInventory').onclick=IMS.closeModal;
    document.getElementById('addInventoryForm').onsubmit=e=>{
      e.preventDefault();
      if(!e.target.checkValidity()) return;
      const data=Object.fromEntries(new FormData(e.target));
      const quantity=Number(data.quantity), reorder=Number(data.reorderLevel);
      if(!Number.isInteger(quantity)||quantity<0||!Number.isInteger(reorder)||reorder<0) return IMS.toast('Quantities must be valid whole numbers','error');
      const all=IMSStorage.list('inventory');
      all.push({id:IMS.nextId('INV',all),productId:data.productId,quantity,reorderLevel:reorder,warehouse:data.warehouse,purchasePrice:Number(data.purchasePrice),sellingPrice:Number(data.sellingPrice),lastUpdated:new Date().toISOString().slice(0,10),status:''});
      IMSStorage.save('inventory',all);IMS.syncInventoryStatus();
      IMS.toast('Inventory record added');IMS.activity('Inventory record added',data.productId,'boxes-stacked');IMS.closeModal();render();
    };
  }
  function removeInventory(id){
    const row=IMSStorage.list('inventory').find(i=>i.id===id);
    const hasHistory=IMSStorage.list('transactions').some(t=>t.productId===row?.productId);
    if(hasHistory) return IMS.confirmDialog('Cannot Delete Inventory','This inventory record has transaction history. Historical data must be preserved.',()=>IMS.closeModal());
    IMS.confirmDialog('Delete Inventory Record','Are you sure you want to delete this inventory record?',()=>{
      IMSStorage.save('inventory',IMSStorage.list('inventory').filter(i=>i.id!==id));
      IMS.toast('Inventory record deleted');IMS.activity('Inventory record deleted',id,'trash');render();
    });
  }
  function stockForm(type){
    const products=IMSStorage.list('products').filter(p=>p.status!=='Discontinued');
    IMS.openModal(type==='in'?'Record Stock In':'Record Stock Out',`<form id="stockForm"><input type="hidden" name="type" value="${type}"><div class="form-grid">
      <div class="form-field full"><label>Product</label><select name="productId" id="txProduct" required><option value="">Select product</option>${products.map(p=>`<option value="${p.id}" ${p.id===products[0]?.id?'':''}>${IMS.escapeHtml(p.name)} (${IMS.escapeHtml(p.sku)})</option>`).join('')}</select></div>
      ${field('Quantity','quantity','',true,'number')}${field('Transaction Date','date',new Date().toISOString().slice(0,10),true,'date')}
      ${type==='in'?selectSupplier('supplierId','Supplier'):selectBuyer('buyerId','Buyer (optional)')}
      ${field('Reference Number','reference','',true)}${textarea('Notes','notes','')}
    </div><div class="modal-footer"><button type="button" class="btn btn-outline" id="cancelStock">Cancel</button><button type="submit" class="btn btn-primary">${type==='in'?'Confirm Stock In':'Confirm Stock Out'}</button></div></form>`);
    document.getElementById('cancelStock').onclick=IMS.closeModal;
    document.getElementById('stockForm').onsubmit=e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.target));submitTransaction(data,e.target)};
  }
  function submitTransaction(data,form){
    if(!form.checkValidity())return;
    const quantity=Number(data.quantity);if(!Number.isInteger(quantity)||quantity<=0)return IMS.toast('Enter a valid positive whole quantity','error');
    const inv=IMSStorage.list('inventory'),row=inv.find(i=>i.productId===data.productId);if(!row)return IMS.toast('No inventory record exists for this product','error');
    if(data.type==='out'&&quantity>row.quantity)return IMS.toast(`Insufficient inventory. Available quantity: ${row.quantity}`,'error');
    row.quantity=data.type==='in'?row.quantity+quantity:row.quantity-quantity;row.lastUpdated=data.date;IMSStorage.save('inventory',inv);IMS.syncInventoryStatus();
    const tx=IMSStorage.list('transactions');
    tx.push({id:IMS.nextId('TXN',tx),productId:data.productId,type:data.type,quantity,date:data.date,reference:data.reference,supplierId:data.supplierId||'',buyerId:data.buyerId||'',notes:data.notes||'',createdAt:new Date().toISOString()});
    IMSStorage.save('transactions',tx);
    if(data.type==='out'&&data.buyerId){const purchases=IMSStorage.list('purchases'),p=IMSStorage.list('products').find(x=>x.id===data.productId);purchases.push({id:IMS.nextId('PUR',purchases),buyerId:data.buyerId,productId:data.productId,quantity,date:data.date,amount:quantity*(p?.sellingPrice||0),status:'Completed'});IMSStorage.save('purchases',purchases);const buyers=IMSStorage.list('buyers'),buyer=buyers.find(x=>x.id===data.buyerId);if(buyer){buyer.totalPurchases=Number(buyer.totalPurchases||0)+quantity*(p?.sellingPrice||0);IMSStorage.save('buyers',buyers)}}
    IMS.toast(data.type==='in'?'Stock-in transaction completed':'Stock-out transaction completed');
    IMS.activity(data.type==='in'?'Stock-in recorded':'Stock-out recorded',row.id+(data.reference?` · ${data.reference}`:''),data.type==='in'?'arrow-down':'arrow-up');
    IMS.closeModal();render();
  }
  function adjust(id){
    const inv=IMSStorage.list('inventory'),row=inv.find(i=>i.id===id),p=IMSStorage.list('products').find(x=>x.id===row.productId);
    IMS.openModal('Adjust Inventory',`<form id="adjustForm"><div class="form-grid">${field('Available Quantity','quantity',row.quantity,true,'number')}${field('Reorder Level','reorderLevel',row.reorderLevel,true,'number')}${field('Warehouse / Location','warehouse',row.warehouse,true)}${field('Purchase Price','purchasePrice',row.purchasePrice,true,'number')}${field('Selling Price','sellingPrice',row.sellingPrice,true,'number')}<div class="modal-footer" style="grid-column:1/-1"><button type="button" class="btn btn-outline" id="cancelAdjust">Cancel</button><button type="submit" class="btn btn-primary">Save Adjustment</button></div></div></form>`);
    document.getElementById('cancelAdjust').onclick=IMS.closeModal;
    document.getElementById('adjustForm').onsubmit=e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target));const saved=inv.find(i=>i.id===row.id);saved.quantity=Math.max(0,Number(d.quantity));saved.reorderLevel=Math.max(0,Number(d.reorderLevel));saved.warehouse=d.warehouse;saved.purchasePrice=Number(d.purchasePrice);saved.sellingPrice=Number(d.sellingPrice);saved.lastUpdated=new Date().toISOString().slice(0,10);IMSStorage.save('inventory',inv);IMS.syncInventoryStatus();IMS.toast('Inventory record adjusted');IMS.activity('Inventory adjusted',p?.name||saved.id,'sliders');IMS.closeModal();render()};
  }
  function view(id){
    const row=IMSStorage.list('inventory').find(i=>i.id===id),p=IMSStorage.list('products').find(x=>x.id===row.productId),tx=IMSStorage.list('transactions').filter(t=>t.productId===row.productId).slice(-10).reverse();
    IMS.openModal(p?.name||'Inventory Details',`<div class="detail-grid">${detail('Inventory ID',row.id)}${detail('SKU',p?.sku||'-')}${detail('Available Quantity',row.quantity)}${detail('Reorder Level',row.reorderLevel)}${detail('Location',row.warehouse)}${detail('Stock Status',IMS.statusBadge(row.status))}${detail('Last Updated',IMS.formatDate(row.lastUpdated))}${detail('Inventory Value',IMS.formatMoney(row.quantity*row.purchasePrice))}</div><h3 style="margin:18px 0 8px">Movement History</h3><div class="table-wrap"><table class="mini-table"><thead><tr><th>Type</th><th>Qty</th><th>Reference</th><th>Date</th></tr></thead><tbody>${tx.length?tx.map(t=>`<tr><td>${IMS.statusBadge(t.type==='in'?'Stock In':'Stock Out')}</td><td>${t.quantity}</td><td>${IMS.escapeHtml(t.reference)}</td><td>${IMS.formatDate(t.date)}</td></tr>`).join(''):'<tr><td colspan="4">No movement history</td></tr>'}</tbody></table></div>`);
  }
  function drawMovements(){
    const tx=IMSStorage.list('transactions').slice(-8).reverse(),products=IMSStorage.list('products');
    document.getElementById('movementTable').innerHTML=`<div class="table-wrap"><table class="mini-table"><thead><tr><th>Reference</th><th>Product</th><th>Type</th><th>Quantity</th><th>Date</th></tr></thead><tbody>${tx.length?tx.map(t=>{const p=products.find(x=>x.id===t.productId);return `<tr><td>${IMS.escapeHtml(t.reference)}</td><td>${IMS.escapeHtml(p?.name||'Unknown')}</td><td>${IMS.statusBadge(t.type==='in'?'Stock In':'Stock Out')}</td><td>${t.type==='in'?'+':'-'}${t.quantity}</td><td>${IMS.formatDate(t.date)}</td></tr>`}).join(''):'<tr><td colspan="5">No movements</td></tr>'}</tbody></table></div>`;
  }
  function exportMovements(){const tx=IMSStorage.list('transactions'),products=IMSStorage.list('products');IMS.downloadCsv('inventory-movements.csv',[{label:'Reference',value:'reference'},{label:'Product',value:r=>products.find(p=>p.id===r.productId)?.name||''},{label:'Type',value:'type'},{label:'Quantity',value:'quantity'},{label:'Date',value:'date'}],tx)}
  function field(l,n,v,r=false,t='text'){return `<div class="form-field"><label>${l}</label><input name="${n}" type="${t}" value="${IMS.escapeHtml(v)}" ${r?'required':''} ${t==='number'?'min="0"':''}></div>`}
  function textarea(l,n,v){return `<div class="form-field full"><label>${l}</label><textarea name="${n}">${IMS.escapeHtml(v)}</textarea></div>`}
  function selectSupplier(n,l){return `<div class="form-field"><label>${l}</label><select name="${n}" required><option value="">Select supplier</option>${IMSStorage.list('suppliers').map(s=>`<option value="${s.id}">${IMS.escapeHtml(s.name)}</option>`).join('')}</select></div>`}
  function selectBuyer(n,l){return `<div class="form-field"><label>${l}</label><select name="${n}"><option value="">No buyer</option>${IMSStorage.list('buyers').map(b=>`<option value="${b.id}">${IMS.escapeHtml(b.name)}</option>`).join('')}</select></div>`}
  function detail(l,v){return `<div class="detail-item"><label>${l}</label><strong>${v}</strong></div>`}
  IMS.register('inventory',{render,search:q=>{query=q;render()}});
})();
