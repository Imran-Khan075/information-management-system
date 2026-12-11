(function () {
  const KEYS = {
    suppliers:'ims_suppliers', buyers:'ims_buyers', products:'ims_products',
    inventory:'ims_inventory', transactions:'ims_transactions',
    purchases:'ims_purchases', activities:'ims_activities', settings:'ims_settings'
  };
  function get(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch (_) {
      return fallback;
    }
  }
  function set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }
  function list(name) {
    const value = get(KEYS[name], []);
    return Array.isArray(value) ? value : [];
  }
  function save(name, value) { set(KEYS[name], value); }
  function exportData() {
    const data = {};
    Object.entries(KEYS).forEach(([name,key]) => { data[name] = get(key, name === 'settings' ? {} : []); });
    const blob = new Blob([JSON.stringify(data,null,2)], {type:'application/json'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = `ims-data-${new Date().toISOString().slice(0,10)}.json`; link.click();
    URL.revokeObjectURL(url);
  }
  function reset() {
    Object.values(KEYS).forEach(key => localStorage.removeItem(key));
  }
  window.IMSStorage = { KEYS, get, set, list, save, exportData, reset };
})();
