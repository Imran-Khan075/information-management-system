(function () {
  const suppliers = [
    ['SUP-1001','Nova Electronics Ltd','Daniel Reed','+1 205 555 0141','daniel@novaelectronics.example','450 Market Avenue','Austin','United States','BR-77201','Active'],
    ['SUP-1002','Harbor Office Solutions','Mia Collins','+1 206 555 0184','mia@harboroffice.example','18 Harbor Street','Seattle','United States','BR-55120','Active'],
    ['SUP-1003','UrbanLiving Furnishings','Leo Patel','+1 312 555 0168','leo@urbanliving.example','90 Commerce Road','Chicago','United States','BR-44318','Active'],
    ['SUP-1004','Blue Ridge Apparel','Sofia Grant','+1 704 555 0129','sofia@blueridge.example','27 Textile Lane','Charlotte','United States','BR-33108','Inactive'],
    ['SUP-1005','FreshField Foods','Noah Kim','+1 503 555 0177','noah@freshfield.example','615 Farm Way','Portland','United States','BR-99810','Active'],
    ['SUP-1006','Summit Hardware Co','Ava Brooks','+1 720 555 0193','ava@summithardware.example','320 Industrial Blvd','Denver','United States','BR-62440','Pending'],
    ['SUP-1007','Global General Traders','Ethan Rivera','+1 305 555 0156','ethan@globalgeneral.example','8 Trade Center','Miami','United States','BR-18722','Active'],
    ['SUP-1008','Precision Tech Parts','Grace Lin','+1 408 555 0137','grace@precisiontech.example','140 Silicon Avenue','San Jose','United States','BR-71194','Active'],
    ['SUP-1009','Metro Paper Group','Henry Cole','+1 214 555 0115','henry@metropaper.example','52 Pine Street','Dallas','United States','BR-44219','Active'],
    ['SUP-1010','Northstar Distributors','Isla Ward','+1 617 555 0188','isla@northstar.example','74 Beacon Road','Boston','United States','BR-63012','Inactive']
  ].map((r,i)=>({id:r[0],name:r[1],contact:r[2],phone:r[3],email:r[4],address:r[5],city:r[6],country:r[7],registration:r[8],status:r[9],notes:['Preferred supplier','Fast delivery','Regional partner','Seasonal supplier','Food-grade certified','New account'][i%6],createdAt:`2025-${String((i%9)+1).padStart(2,'0')}-${String((i%25)+3).padStart(2,'0')}`}));

  const buyers = [
    ['BUY-2001','Westbridge Retail','Oliver James','+1 512 555 0101','oliver@westbridge.example','12 Retail Park','Austin','United States','Retailer','Active'],
    ['BUY-2002','Cascade Markets','Emma Brown','+1 503 555 0102','emma@cascade.example','91 Market Street','Portland','United States','Company','Active'],
    ['BUY-2003','Acme Office Group','Liam Wilson','+1 214 555 0103','liam@acmeoffice.example','203 Corporate Drive','Dallas','United States','Wholesaler','Active'],
    ['BUY-2004','Brightline Stores','Ava Turner','+1 305 555 0104','ava@brightline.example','67 Ocean Avenue','Miami','United States','Retailer','Pending'],
    ['BUY-2005','Citywide Hardware','Lucas Martin','+1 720 555 0105','lucas@citywide.example','88 Depot Road','Denver','United States','Distributor','Active'],
    ['BUY-2006','Independent Customer','Mila Davis','+1 617 555 0106','mila.davis@example.com','44 Elm Street','Boston','United States','Individual','Active'],
    ['BUY-2007','Enterprise Supply Co','James Clark','+1 312 555 0107','james@enterprisesupply.example','155 Lake Street','Chicago','United States','Company','Inactive'],
    ['BUY-2008','Golden Basket','Chloe Lewis','+1 206 555 0108','chloe@goldenbasket.example','22 Green Way','Seattle','United States','Wholesaler','Active'],
    ['BUY-2009','North Point Retail','Benjamin Hall','+1 704 555 0109','ben@northpoint.example','9 Commerce Lane','Charlotte','United States','Retailer','Active'],
    ['BUY-2010','ProServe Distributors','Amelia Young','+1 408 555 0110','amelia@proserve.example','120 Service Road','San Jose','United States','Distributor','Active'],
    ['BUY-2011','Modern Spaces LLC','Henry King','+1 602 555 0111','henry@modernspaces.example','77 Desert View','Phoenix','United States','Company','Active'],
    ['BUY-2012','Corner Market','Evelyn Scott','+1 410 555 0112','evelyn@cornermarket.example','31 Market Square','Baltimore','United States','Retailer','Inactive'],
    ['BUY-2013','Allied Purchasing','Jack Green','+1 713 555 0113','jack@allied.example','600 Energy Avenue','Houston','United States','Wholesaler','Active'],
    ['BUY-2014','Personal Buyer','Scarlett Adams','+1 213 555 0114','scarlett.adams@example.com','19 Sunset Boulevard','Los Angeles','United States','Individual','Active'],
    ['BUY-2015','National Trade Hub','William Baker','+1 202 555 0115','william@nationaltrade.example','41 Capitol Plaza','Washington','United States','Distributor','Pending']
  ].map((r,i)=>({id:r[0],name:r[1],contact:r[2],phone:r[3],email:r[4],address:r[5],city:r[6],country:r[7],type:r[8],status:r[9],totalPurchases:(i+1)*1250+(i%3)*275,outstanding:(i%4)*420,createdAt:`2025-${String((i%10)+1).padStart(2,'0')}-${String((i%26)+2).padStart(2,'0')}`,notes:'Regular purchasing account'}));

  const productData = [
    ['PRD-3001','Wireless Business Keyboard','KB-1001','Accessories','Compact wireless keyboard','Electronics','SUP-1001','28.50','49.99','Piece','Active'],
    ['PRD-3002','27-inch LCD Monitor','MON-2700','Computer Displays','Full HD business monitor','Electronics','SUP-1008','145.00','229.99','Piece','Active'],
    ['PRD-3003','A4 Copy Paper Ream','PAPR-A4','Paper Products','500-sheet white office paper','Office Supplies','SUP-1009','3.25','5.99','Ream','Active'],
    ['PRD-3004','Executive Desk Chair','CHR-EXEC','Furniture','Ergonomic executive office chair','Furniture','SUP-1003','118.00','189.99','Piece','Active'],
    ['PRD-3005','Cotton Polo Shirt','APP-POL','Apparel','Premium cotton polo shirt','Clothing','SUP-1004','9.50','21.99','Piece','Inactive'],
    ['PRD-3006','Whole Bean Coffee','FOD-COF','Food & Beverage','Medium roast 1kg coffee bag','Food & Beverages','SUP-1005','8.75','16.50','Bag','Active'],
    ['PRD-3007','Cordless Drill Kit','HWR-DRL','Power Tools','18V cordless drill with case','Hardware','SUP-1006','52.00','89.99','Kit','Active'],
    ['PRD-3008','USB-C Docking Station','DOC-USC','Accessories','11-port universal docking station','Electronics','SUP-1001','72.00','129.99','Piece','Active'],
    ['PRD-3009','Mesh Storage Basket','GEN-BSK','Storage','Stackable metal storage basket','General Merchandise','SUP-1007','7.25','14.99','Piece','Active'],
    ['PRD-3010','Safety Work Gloves','HWR-GLV','Safety','Durable cut-resistant work gloves','Hardware','SUP-1006','4.50','9.99','Pair','Active'],
    ['PRD-3011','Conference Table','FURN-CON','Furniture','Seats 8, modern conference table','Furniture','SUP-1003','260.00','429.99','Piece','Active'],
    ['PRD-3012','Thermal Receipt Printer','PRN-TRM','Point of Sale','High-speed receipt printer','Electronics','SUP-1008','85.00','149.99','Piece','Active'],
    ['PRD-3013','Desk Organizer Set','OFF-ORG','Desk Accessories','Three-tier desk organizer','Office Supplies','SUP-1002','11.50','24.99','Set','Active'],
    ['PRD-3014','Insulated Water Bottle','GEN-BTL','Drinkware','Reusable 750ml bottle','General Merchandise','SUP-1007','6.25','13.99','Piece','Discontinued'],
    ['PRD-3015','Heavy Duty Stapler','OFF-STP','Stationery','Metal stapler for daily use','Office Supplies','SUP-1009','13.75','29.99','Piece','Active'],
    ['PRD-3016','Wireless Barcode Scanner','SCN-BRC','Point of Sale','2D wireless barcode scanner','Electronics','SUP-1008','92.00','159.99','Piece','Active'],
    ['PRD-3017','Steel Shelving Unit','HWR-SHF','Storage','Adjustable industrial shelving','Hardware','SUP-1006','68.00','119.99','Unit','Active'],
    ['PRD-3018','Organic Granola 400g','FOD-GRN','Food & Beverage','Natural fruit and oat granola','Food & Beverages','SUP-1005','3.90','7.49','Pack','Active'],
    ['PRD-3019','Notebook Set','OFF-NBK','Stationery','Set of three hardcover notebooks','Office Supplies','SUP-1002','5.50','11.99','Set','Active'],
    ['PRD-3020','Utility Cable Kit','HWR-CBL','Electrical','Mixed cable and adapter kit','Hardware','SUP-1010','14.00','27.99','Kit','Inactive']
  ].map((r,i)=>({id:r[0],name:r[1],sku:r[2],categoryName:r[3],description:r[4],category:r[5],supplierId:r[6],purchasePrice:Number(r[7]),sellingPrice:Number(r[8]),unit:r[9],status:r[10],barcode:`8${String(i+100000000).padStart(9,'0')}`,createdAt:`2025-${String((i%9)+1).padStart(2,'0')}-${String((i%27)+1).padStart(2,'0')}`,image:''}));

  function initialize() {
    const s = window.IMSStorage;
    if (!s.list('suppliers').length) s.save('suppliers', suppliers);
    if (!s.list('buyers').length) s.save('buyers', buyers);
    if (!s.list('products').length) s.save('products', productData);
    if (!s.list('inventory').length) {
      const quantities=[42,18,250,8,0,96,12,35,75,180,6,22,64,30,48,14,10,120,85,0];
      const reorder=[15,10,100,5,10,30,8,12,25,50,3,8,20,15,20,7,4,40,30,10];
      const locations=['Warehouse A','Warehouse B','Storage Room 1','Showroom','Warehouse C'];
      s.save('inventory', productData.map((p,i)=>({id:`INV-${4001+i}`,productId:p.id,quantity:quantities[i],reorderLevel:reorder[i],warehouse:locations[i%locations.length],purchasePrice:p.purchasePrice,sellingPrice:p.sellingPrice,lastUpdated:`2025-12-${String((i%28)+1).padStart(2,'0')}`,status:''})));
    }
    if (!s.list('transactions').length) {
      const tx=[];
      for(let i=0;i<18;i++){
        const p=productData[(i*3)%20], supplier=suppliers[(i*2)%10], buyer=buyers[(i*4)%15];
        tx.push({id:`TXN-${5001+i}`,productId:p.id,type:i<9?'in':'out',quantity:i%5+3,date:`2025-12-${String((i%28)+1).padStart(2,'0')}`,reference:`REF-${9001+i}`,supplierId:i<9?supplier.id:'',buyerId:i>=9?buyer.id:'',notes:i%2?'Routine replenishment':'Sales transaction',createdAt:`2025-12-${String((i%28)+1).padStart(2,'0')}T10:00:00`});
      }
      s.save('transactions',tx);
    }
    if (!s.list('purchases').length) s.save('purchases',[
      {id:'PUR-6001',buyerId:'BUY-2001',productId:'PRD-3001',quantity:8,date:'2025-12-02',amount:399.92,status:'Completed'},
      {id:'PUR-6002',buyerId:'BUY-2003',productId:'PRD-3003',quantity:40,date:'2025-12-05',amount:239.60,status:'Completed'},
      {id:'PUR-6003',buyerId:'BUY-2008',productId:'PRD-3006',quantity:24,date:'2025-12-08',amount:396.00,status:'Completed'},
      {id:'PUR-6004',buyerId:'BUY-2010',productId:'PRD-3016',quantity:5,date:'2025-12-11',amount:799.95,status:'Pending'}
    ]);
    if (!s.list('activities').length) s.save('activities',[
      {text:'Inventory stock-in recorded',detail:'Wireless Barcode Scanner',time:'Today, 10:30 AM',icon:'arrow-down',type:'info'},
      {text:'New buyer registered',detail:'National Trade Hub',time:'Today, 9:15 AM',icon:'user-plus',type:'success'},
      {text:'Low stock alert',detail:'Executive Desk Chair',time:'Yesterday, 4:42 PM',icon:'triangle-exclamation',type:'warning'},
      {text:'Product information updated',detail:'27-inch LCD Monitor',time:'Yesterday, 2:20 PM',icon:'pen',type:'info'}
    ]);
    if (!Object.keys(s.get(s.KEYS.settings,{})).length) s.save('settings',{
      applicationName:'Information Management System',companyName:'Northwind Operations',companyAddress:'1250 Enterprise Avenue',
      companyEmail:'operations@northwind.example',companyPhone:'+1 800 555 0199',adminName:'Alex Morgan',
      adminRole:'Administrator',theme:'light',dateFormat:'MM/DD/YYYY'
    });
  }
  window.IMSData = { suppliers, buyers, productData, initialize };
})();
