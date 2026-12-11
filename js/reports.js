(function(){
  let dateFrom='',dateTo='',report='all';
  function render(){
    document.getElementById('content').innerHTML=`
      <div class="page-header"><div><h2>Reports &amp; Analytics</h2><p>Analyze business records and export operational reports.</p></div><div style="display:flex;gap:8px"><button class="btn btn-outline" id="printReport"><i class="fa-solid fa-print"></i> Print</button><button class="btn btn-primary" id="exportReport"><i class="fa-solid fa-download"></i> Export CSV</button></div></div>
      <div class="card" style="margin-bottom:16px"><div class="table-toolbar"><div class="filter-group"><select class="filter-select" id="reportType"><option value="all">All Reports</option><option value="suppliers">Supplier Report</option><option value="buyers">Buyer Report</option><option value="products">Product Report</option><option value="inventory">Inventory Report</option></select><input class="filter-select" id="dateFrom" type="date" value="${dateFrom}" aria-label="From date"><input class="filter-select" id="dateTo" type="date" value="${dateTo}" aria-label="To date"></div><button class="btn btn-outline btn-small" id="clearReport">Clear Filters</button></div></div>
      <div id="reportContent"></div>`;
    document.getElementById('reportType').value=report;
    document.getElementById('reportType').onchange=e=>{report=e.target.value;draw()};
    document.getElementById('dateFrom').onchange=e=>{dateFrom=e.target.value;draw()};
    document.getElementById('dateTo').onchange=e=>{dateTo=e.target.value;draw()};
    document.getElementById('clearReport').onclick=()=>{dateFrom='';dateTo='';report='all';render()};
    document.getElementById('printReport').onclick=()=>window.print();
    document.getElementById('exportReport').onclick=exportReport;
    draw();
  }
  function draw(){
    const suppliers=IMSStorage.list('suppliers'),buyers=IMSStorage.list('buyers'),products=IMSStorage.list('products'),inventory=IMSStorage.list('inventory'),tx=IMSStorage.list('transactions');
    const filteredTx=tx.filter(t=>(!dateFrom||t.date>=dateFrom)&&(!dateTo||t.date<=dateTo));
    let html='';
    if(report==='all'||report==='suppliers') html+=section('Supplier Report',[
      ['Total Suppliers',suppliers.length],['Active Suppliers',suppliers.filter(x=>x.status==='Active').length],['Inactive Suppliers',suppliers.filter(x=>x.status==='Inactive').length],['Pending Suppliers',suppliers.filter(x=>x.status==='Pending').length]
    ],supplierRows(suppliers));
    if(report==='all'||report==='buyers') html+=section('Buyer Report',[
      ['Total Buyers',buyers.length],['Active Buyers',buyers.filter(x=>x.status==='Active').length],['Outstanding Balance',IMS.formatMoney(buyers.reduce((a,x)=>a+Number(x.outstanding||0),0))],['Business Buyers',buyers.filter(x=>x.type!=='Individual').length]
    ],buyerRows(buyers));
    if(report==='all'||report==='products') html+=section('Product Report',[
      ['Total Products',products.length],['Active Products',products.filter(x=>x.status==='Active').length],['Categories',new Set(products.map(x=>x.category)).size],['Discontinued',products.filter(x=>x.status==='Discontinued').length]
    ],productRows(products));
    if(report==='all'||report==='inventory') html+=section('Inventory Report',[
      ['Inventory Records',inventory.length],['Low Stock',inventory.filter(x=>x.status==='Low Stock').length],['Out of Stock',inventory.filter(x=>x.status==='Out of Stock').length],['Stock Value',IMS.formatMoney(inventory.reduce((a,x)=>a+Number(x.quantity)*Number(x.purchasePrice),0))]
    ],inventoryRows(inventory,products,filteredTx));
    document.getElementById('reportContent').innerHTML=html;
  }
  function section(title,stats,tableHtml){
    return `<div class="card" style="margin-bottom:16px"><div class="card-header"><h3>${title}</h3></div><div class="card-body" style="padding-bottom:10px"><div class="stats-grid" style="margin-bottom:10px">${stats.map(s=>`<div class="stat-card" style="box-shadow:none"><span class="stat-copy"><span class="stat-label">${s[0]}</span><span class="stat-value">${s[1]}</span></span></div>`).join('')}</div></div>${tableHtml}</div>`;
  }
  function supplierRows(rows){return table(['Supplier','City','Status'],rows.slice(0,10).map(x=>[x.name,x.city,x.status]))}
  function buyerRows(rows){return table(['Buyer','Type','Status'],rows.slice(0,10).map(x=>[x.name,x.type,x.status]))}
  function productRows(rows){return table(['Product','Category','Supplier','Price'],rows.slice(0,10).map(x=>[x.name,x.category,x.supplierId,IMS.formatMoney(x.sellingPrice)]))}
  function inventoryRows(inv,products,tx){return table(['Product','Available','Status','Movement'],inv.slice(0,10).map(i=>[products.find(p=>p.id===i.productId)?.name||'Unknown',i.quantity,i.status,tx.filter(t=>t.productId===i.productId).length]))}
  function table(headers,rows){return `<div class="table-wrap"><table class="mini-table"><thead><tr>${headers.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(v=>`<td>${IMS.escapeHtml(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`}
  function exportReport(){
    const suppliers=IMSStorage.list('suppliers'),buyers=IMSStorage.list('buyers'),products=IMSStorage.list('products'),inventory=IMSStorage.list('inventory'),tx=IMSStorage.list('transactions');
    const columns=[{label:'Report Type',value:'type'},{label:'Record ID',value:'id'},{label:'Name',value:'name'},{label:'Category / Status',value:'category'},{label:'Value',value:'value'}];
    let rows=[];
    if(report==='all'||report==='suppliers')rows.push(...suppliers.map(x=>({type:'Supplier',id:x.id,name:x.name,category:x.status,value:x.city})));
    if(report==='all'||report==='buyers')rows.push(...buyers.map(x=>({type:'Buyer',id:x.id,name:x.name,category:x.status,value:x.type})));
    if(report==='all'||report==='products')rows.push(...products.map(x=>({type:'Product',id:x.id,name:x.name,category:x.category,value:x.sellingPrice})));
    if(report==='all'||report==='inventory')rows.push(...inventory.map(x=>({type:'Inventory',id:x.id,name:products.find(p=>p.id===x.productId)?.name||'Unknown',category:x.status,value:x.quantity})));
    if(report==='all')rows.push(...tx.filter(t=>(!dateFrom||t.date>=dateFrom)&&(!dateTo||t.date<=dateTo)).map(x=>({type:'Transaction',id:x.reference,name:products.find(p=>p.id===x.productId)?.name||'Unknown',category:x.type,value:x.quantity})));
    IMS.downloadCsv('ims-report.csv',columns,rows);
  }
  IMS.register('reports',{render,search:q=>render()});
})();
