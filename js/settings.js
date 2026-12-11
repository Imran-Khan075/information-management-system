(function(){
  function render(){
    const s=IMSStorage.get(IMSStorage.KEYS.settings,{});
    document.getElementById('content').innerHTML=`
      <div class="page-header"><div><h2>Application Settings</h2><p>Configure company information, profile and demonstration data.</p></div></div>
      <div class="dashboard-grid">
        <div class="card"><div class="card-header"><h3>General Information</h3></div><div class="card-body"><form id="settingsForm"><div class="form-grid">
          ${field('Application Name','applicationName',s.applicationName||'')}${field('Company Name','companyName',s.companyName||'')}
          ${field('Company Email','companyEmail',s.companyEmail||'','email')}${field('Company Contact','companyPhone',s.companyPhone||'','tel')}
          ${field('Company Address','companyAddress',s.companyAddress||'','text','full')}
          ${select('Theme','theme',['light','blue'],s.theme||'light')}${select('Date Format','dateFormat',['MM/DD/YYYY','DD/MM/YYYY'],s.dateFormat||'MM/DD/YYYY')}
        </div><div class="modal-footer"><button type="submit" class="btn btn-primary"><i class="fa-solid fa-floppy-disk"></i> Save Settings</button></div></form></div></div>
        <div class="card"><div class="card-header"><h3>Administrator Profile</h3></div><div class="card-body"><form id="profileForm"><div class="form-grid">
          ${field('Administrator Name','adminName',s.adminName||'')}${field('Role','adminRole',s.adminRole||'Administrator')}
        </div><p style="color:var(--muted);font-size:12px;margin:14px 0 0">Profile and security settings are frontend demonstrations and do not provide server-side authentication.</p><div class="modal-footer"><button type="submit" class="btn btn-primary">Update Profile</button></div></form></div></div>
      </div>
      <div class="card" style="margin-top:16px"><div class="card-header"><h3>Data Management</h3></div><div class="card-body"><div class="detail-grid">
        <div class="detail-item"><label>Export Demonstration Data</label><strong>Download all local records as JSON</strong><div style="margin-top:12px"><button class="btn btn-outline" id="exportData"><i class="fa-solid fa-file-export"></i> Export Data</button></div></div>
        <div class="detail-item"><label>Reset Demonstration Data</label><strong>Restore the original sample records</strong><div style="margin-top:12px"><button class="btn btn-danger" id="resetData"><i class="fa-solid fa-arrow-rotate-left"></i> Reset Data</button></div></div>
      </div></div></div>`;
    document.getElementById('settingsForm').onsubmit=e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.target));IMSStorage.save('settings',{...s,...data});applyTheme(data.theme);IMS.toast('Settings saved successfully')};
    document.getElementById('profileForm').onsubmit=e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.target));IMSStorage.save('settings',{...IMSStorage.get(IMSStorage.KEYS.settings,{}),...data});IMS.setProfile();IMS.toast('Administrator profile updated')};
    document.getElementById('exportData').onclick=()=>{IMSStorage.exportData();IMS.toast('Application data exported')};
    document.getElementById('resetData').onclick=()=>IMS.confirmDialog('Reset Demonstration Data','This will remove all changes and restore the original sample records. This action cannot be undone.',()=>{
      IMSStorage.reset();IMSData.initialize();IMS.syncInventoryStatus();render();IMS.navigate('dashboard');IMS.toast('Demonstration data reset');
    });
    applyTheme(s.theme);
  }
  function applyTheme(theme){
    document.documentElement.style.filter=theme==='blue'?'hue-rotate(8deg)':'none';
  }
  function field(l,n,v,t='text',cls=''){return `<div class="form-field ${cls==='full'?'full':''}"><label>${l}</label><input name="${n}" type="${t}" value="${IMS.escapeHtml(v)}" ${cls!=='full'&&l.includes('Address')?'required':''}></div>`}
  function select(l,n,o,v){return `<div class="form-field"><label>${l}</label><select name="${n}">${o.map(x=>`<option ${x===v?'selected':''}>${x}</option>`).join('')}</select></div>`}
  IMS.register('settings',{render,search:q=>render()});
})();
