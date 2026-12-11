(function(){
  let charts=[];
  function table(headers,rows){
    return `<div class="table-wrap"><table><thead><tr>${headers.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${(Array.isArray(rows)?rows:[rows]).join('')}</tbody></table></div>`;
  }
  function render(){
    const s=IMSStorage, products=s.list('products'), suppliers=s.list('suppliers'), buyers=s.list('buyers'), inventory=s.list('inventory'), tx=s.list('transactions');
    const quantity=inventory.reduce((a,i)=>a+Number(i.quantity||0),0);
    const value=inventory.reduce((a,i)=>a+(Number(i.quantity||0)*Number(i.purchasePrice||0)),0);
    const low=inventory.filter(i=>IMS.getStockStatus(i.quantity,i.reorderLevel)!=='In Stock').length;
    document.getElementById('content').innerHTML=`
      <div class="page-header"><div><h2>Business Overview</h2><p>Monitor your operations and inventory performance.</p></div><button class="btn btn-primary" id="dashboardAdd"><i class="fa-solid fa-plus"></i> Quick Actions</button></div>
      <div class="stats-grid">
        ${stat('suppliers','truck-field','blue',suppliers.length,'Total Suppliers','Active: '+suppliers.filter(x=>x.status==='Active').length)}
        ${stat('buyers','users','purple',buyers.length,'Total Buyers','Active: '+buyers.filter(x=>x.status==='Active').length)}
        ${stat('products','tags','green',products.length,'Total Products','Active: '+products.filter(x=>x.status==='Active').length)}
        ${stat('inventory','boxes-stacked','orange',inventory.length,'Inventory Items',quantity+' units in stock')}
        ${stat('dashboard','boxes-stacked','blue',quantity,'Total Stock Quantity','Across all products')}
        ${stat('inventory','triangle-exclamation','red',low,'Low / Out of Stock','Needs attention')}
        ${stat('reports','sack-dollar','green',IMS.formatMoney(value),'Inventory Value','At purchase price')}
        ${stat('inventory','arrow-right-arrow-left','purple',tx.length,'Recent Transactions','All stock movements')}
      </div>
      <div class="dashboard-grid">
        <div class="card"><div class="card-header"><h3>Monthly Stock Movement</h3><span class="badge neutral">Last 6 months</span></div><div class="chart-wrap"><canvas id="movementChart"></canvas></div></div>
        <div class="card"><div class="card-header"><h3>Stock Status</h3></div><div class="chart-wrap"><canvas id="stockChart"></canvas></div></div>
      </div>
      <div class="dashboard-grid">
        <div class="card"><div class="card-header"><h3>Recent Inventory Transactions</h3><button class="btn btn-outline btn-small" data-go="inventory">View all</button></div>${recentTransactions()}</div>
        <div class="card"><div class="card-header"><h3>Low Stock Alerts</h3><button class="btn btn-outline btn-small" data-go="inventory">Manage</button></div>${lowStock()}</div>
      </div>
      <div class="dashboard-grid">
        <div class="card"><div class="card-header"><h3>Product Categories</h3></div><div class="chart-wrap"><canvas id="categoryChart"></canvas></div></div>
        <div class="card"><div class="card-header"><h3>Recent Activities</h3></div><div class="card-body">${activities()}</div></div>
      </div>`;
    document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>IMS.navigate(b.dataset.go));
    document.querySelectorAll('[data-stat-page]').forEach(b=>b.onclick=()=>IMS.navigate(b.dataset.statPage));
    document.getElementById('dashboardAdd').onclick=()=>IMS.openModal('Quick Actions',`<div class="detail-grid">
      <button class="btn btn-outline" data-quick="suppliers"><i class="fa-solid fa-truck-field"></i> Add Supplier</button>
      <button class="btn btn-outline" data-quick="buyers"><i class="fa-solid fa-user-plus"></i> Add Buyer</button>
      <button class="btn btn-outline" data-quick="products"><i class="fa-solid fa-tag"></i> Add Product</button>
      <button class="btn btn-outline" data-quick="inventory"><i class="fa-solid fa-arrow-right-arrow-left"></i> Stock Transaction</button></div>`);
    document.querySelectorAll('[data-quick]').forEach(b=>b.onclick=()=>{IMS.closeModal();IMS.navigate(b.dataset.quick);setTimeout(()=>document.querySelector('[data-add]')?.click(),50)});
    drawCharts();
  }
  function stat(page,icon,cls,value,label,meta){
    return `<button class="stat-card" data-stat-page="${page}" style="border:1px solid var(--border);text-align:left;width:100%;cursor:pointer"><span class="stat-icon ${cls}"><i class="fa-solid fa-${icon}"></i></span><span class="stat-copy"><span class="stat-label">${label}</span><span class="stat-value">${value}</span><span class="stat-meta">${meta}</span></span></button>`;
  }
  function recentTransactions(){
    const tx=IMSStorage.list('transactions').slice(-5).reverse(),products=IMSStorage.list('products'),buyers=IMSStorage.list('buyers');
    return table(['Transaction','Product','Quantity','Date'],tx.map(t=>{const p=products.find(x=>x.id===t.productId);return `<tr><td><span class="badge ${t.type==='in'?'success':'info'}">${t.type==='in'?'Stock In':'Stock Out'}</span><div class="row-secondary">${IMS.escapeHtml(t.reference)}</div></td><td><div class="row-primary">${IMS.escapeHtml(p?.name||'Unknown')}</div></td><td>${t.type==='in'?'+':'-'}${t.quantity}</td><td>${IMS.formatDate(t.date)}</td></tr>`}).join(''));
  }
  function lowStock(){
    const inv=IMSStorage.list('inventory').filter(i=>IMS.getStockStatus(i.quantity,i.reorderLevel)!=='In Stock'),products=IMSStorage.list('products');
    if(!inv.length)return `<div class="empty-state"><i class="fa-solid fa-circle-check"></i><h3>Stock levels healthy</h3></div>`;
    return `<div class="low-list">${inv.slice(0,5).map(i=>{const p=products.find(x=>x.id===i.productId);return `<div class="low-item"><div><div class="row-primary">${IMS.escapeHtml(p?.name||'Unknown')}</div><div class="row-secondary">${i.quantity} remaining</div></div>${IMS.statusBadge(IMS.getStockStatus(i.quantity,i.reorderLevel))}</div>`}).join('')}</div>`;
  }
  function activities(){
    return `<div class="activity-list">${IMSStorage.list('activities').slice(0,5).map(a=>`<div class="activity-item"><div class="activity-icon"><i class="fa-solid fa-${IMS.escapeHtml(a.icon)}"></i></div><div class="activity-copy"><strong>${IMS.escapeHtml(a.text)}</strong><span>${IMS.escapeHtml(a.detail)} · ${IMS.escapeHtml(a.time)}</span></div></div>`).join('')}</div>`;
  }
  function drawCharts(){
    if(!window.Chart)return;
    charts.forEach(c=>c.destroy());charts=[];
    const inv=IMSStorage.list('inventory'),products=IMSStorage.list('products');
    const inStock=inv.filter(i=>i.status==='In Stock').length,low=inv.filter(i=>i.status==='Low Stock').length,out=inv.filter(i=>i.status==='Out of Stock').length;
    charts.push(new Chart(document.getElementById('stockChart'),{type:'doughnut',data:{labels:['In Stock','Low Stock','Out of Stock'],datasets:[{data:[inStock,low,out],backgroundColor:['#16A34A','#F59E0B','#DC2626'],borderWidth:0}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{position:'bottom'}}}}));
    const tx=IMSStorage.list('transactions'),months=['Jul','Aug','Sep','Oct','Nov','Dec'];
    const ins=months.map((_,idx)=>tx.filter(t=>t.type==='in'&&Number(t.date.slice(5,7))===idx+7).reduce((a,t)=>a+Number(t.quantity),0));
    const outs=months.map((_,idx)=>tx.filter(t=>t.type==='out'&&Number(t.date.slice(5,7))===idx+7).reduce((a,t)=>a+Number(t.quantity),0));
    charts.push(new Chart(document.getElementById('movementChart'),{type:'bar',data:{labels:months,datasets:[{label:'Stock In',data:ins,backgroundColor:'#2563EB',borderRadius:5},{label:'Stock Out',data:outs,backgroundColor:'#93C5FD',borderRadius:5}]},options:{responsive:true,maintainAspectRatio:false,scales:{y:{beginAtZero:true,grid:{color:'#E2E8F0'}},x:{grid:{display:false}}},plugins:{legend:{position:'bottom'}}}}));
    const categories={};products.forEach(p=>categories[p.category]=(categories[p.category]||0)+1);
    charts.push(new Chart(document.getElementById('categoryChart'),{type:'polarArea',data:{labels:Object.keys(categories),datasets:[{data:Object.values(categories),backgroundColor:['#2563EB','#60A5FA','#16A34A','#F59E0B','#A78BFA','#EC4899','#14B8A6','#94A3B8']}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{position:'right',labels:{boxWidth:10}}}}}));
  }
  IMS.register('dashboard',{render,search:q=>render()});
})();
