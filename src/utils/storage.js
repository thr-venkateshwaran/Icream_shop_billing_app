window.IceBill = window.IceBill || {};

(function () {
  const KEYS = {
    SHOP_INFO: 'icebill_shop_info_v1',
    PRODUCTS: 'icebill_products_v1',
    BILLS: 'icebill_bills_v1',
    BILL_SEQ: 'icebill_next_bill_seq_v1',
  };

  function safeRead(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed !== null && parsed !== undefined ? parsed : fallback;
    } catch (err) {
      console.error('Failed to read from localStorage:', key, err);
      return fallback;
    }
  }

  function safeWrite(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      console.error('Failed to write to localStorage:', key, err);
      return false;
    }
  }

  function loadShopInfo() {
    const defaults = window.IceBill.DEFAULT_SHOP_INFO;
    const saved = safeRead(KEYS.SHOP_INFO, null);
    if (!saved || typeof saved !== 'object') {
      return { ...defaults };
    }
    return {
      name: typeof saved.name === 'string' && saved.name.trim() ? saved.name : defaults.name,
      address: typeof saved.address === 'string' ? saved.address : defaults.address,
      phone: typeof saved.phone === 'string' ? saved.phone : defaults.phone,
    };
  }

  function saveShopInfo(info) {
    return safeWrite(KEYS.SHOP_INFO, info);
  }

  function loadProducts() {
    const defaults = window.IceBill.DEFAULT_PRODUCTS;
    const saved = safeRead(KEYS.PRODUCTS, null);
    if (!Array.isArray(saved)) {
      return defaults.map((p) => ({ ...p }));
    }
    return saved.filter(
      (p) => p && typeof p.id === 'string' && typeof p.name === 'string' && Number.isFinite(Number(p.price))
    );
  }

  function saveProducts(products) {
    return safeWrite(KEYS.PRODUCTS, products);
  }

  function loadBills() {
    const saved = safeRead(KEYS.BILLS, []);
    return Array.isArray(saved) ? saved : [];
  }

  function saveBills(bills) {
    return safeWrite(KEYS.BILLS, bills);
  }

  function allocateBillNumber() {
    const currentSeq = Number(safeRead(KEYS.BILL_SEQ, 1));
    const seq = Number.isInteger(currentSeq) && currentSeq > 0 ? currentSeq : 1;
    safeWrite(KEYS.BILL_SEQ, seq + 1);
    return `IB-${String(seq).padStart(4, '0')}`;
  }

  window.IceBill.storage = {
    loadShopInfo,
    saveShopInfo,
    loadProducts,
    saveProducts,
    loadBills,
    saveBills,
    allocateBillNumber,
  };
})();
