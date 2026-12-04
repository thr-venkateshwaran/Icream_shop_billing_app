window.IceBill = window.IceBill || {};

window.IceBill.App = function App() {
  const { useState, useEffect, useMemo } = React;
  const {
    Header,
    DashboardStats,
    MenuGrid,
    CartPanel,
    ProductModal,
    ReceiptModal,
    ShopSettingsModal,
    BillHistory,
    storage,
    currency,
    dateTime,
  } = window.IceBill;

  const [shopInfo, setShopInfo] = useState(() => storage.loadShopInfo());
  const [products, setProducts] = useState(() => storage.loadProducts());
  const [bills, setBills] = useState(() => storage.loadBills());

  const [currentTime, setCurrentTime] = useState(() => new Date());
  const [activeView, setActiveView] = useState('billing');

  const [cartItems, setCartItems] = useState([]);
  const [discountInput, setDiscountInput] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [amountReceived, setAmountReceived] = useState('');
  const [billError, setBillError] = useState('');

  const [productModalState, setProductModalState] = useState({
    isOpen: false,
    product: null,
  });
  const [isShopModalOpen, setIsShopModalOpen] = useState(false);
  const [activeReceipt, setActiveReceipt] = useState(null);
  const [notice, setNotice] = useState('');

  // Live clock
  useEffect(() => {
    const timer = window.setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Auto-dismiss status notice
  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(''), 2800);
    return () => window.clearTimeout(timer);
  }, [notice]);

  // Persist shop info, products, and bills
  useEffect(() => {
    storage.saveShopInfo(shopInfo);
  }, [shopInfo]);

  useEffect(() => {
    storage.saveProducts(products);
  }, [products]);

  useEffect(() => {
    storage.saveBills(bills);
  }, [bills]);

  const todayKey = dateTime.getLocalDateKey(currentTime);

  const { todaySales, todayBillCount } = useMemo(() => {
    let sales = 0;
    let count = 0;
    for (const bill of bills) {
      if (dateTime.getLocalDateKey(bill.createdAt) === todayKey) {
        sales += Number(bill.grandTotal) || 0;
        count += 1;
      }
    }
    return {
      todaySales: currency.roundCurrency(sales),
      todayBillCount: count,
    };
  }, [bills, todayKey]);

  function resetCurrentBill() {
    setCartItems([]);
    setDiscountInput('');
    setPaymentMethod('Cash');
    setAmountReceived('');
    setBillError('');
  }

  function handleNewBill() {
    resetCurrentBill();
    setActiveView('billing');
    setNotice('Started a fresh bill.');
  }

  function handleAddToCart(product) {
    setBillError('');
    setCartItems((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: (Number(item.quantity) || 0) + 1 }
            : item
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          price: product.price,
          quantity: 1,
        },
      ];
    });
  }

  function handleUpdateQuantity(productId, rawNextQty, isTyping = false) {
    setBillError('');
    if (isTyping) {
      setCartItems((prev) =>
        prev.map((item) =>
          item.productId === productId ? { ...item, quantity: rawNextQty } : item
        )
      );
      return;
    }

    const nextQty = parseInt(rawNextQty, 10);
    if (!Number.isFinite(nextQty) || nextQty <= 0) {
      setCartItems((prev) => prev.filter((item) => item.productId !== productId));
      return;
    }

    setCartItems((prev) =>
      prev.map((item) =>
        item.productId === productId ? { ...item, quantity: nextQty } : item
      )
    );
  }

  function handleRemoveItem(productId) {
    setBillError('');
    setCartItems((prev) => prev.filter((item) => item.productId !== productId));
  }

  function handleSaveProduct(savedProduct) {
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === savedProduct.id);
      if (exists) {
        return prev.map((p) => (p.id === savedProduct.id ? savedProduct : p));
      }
      return [...prev, savedProduct];
    });

    // Keep any matching item in the active cart in sync with updated name/price
    setCartItems((prev) =>
      prev.map((item) =>
        item.productId === savedProduct.id
          ? { ...item, name: savedProduct.name, price: savedProduct.price }
          : item
      )
    );

    setProductModalState({ isOpen: false, product: null });
    setNotice(`Saved "${savedProduct.name}".`);
  }

  function handleDeleteProduct(productId) {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    setCartItems((prev) => prev.filter((item) => item.productId !== productId));
    setProductModalState({ isOpen: false, product: null });
    setNotice('Product removed from menu.');
  }

  function handleSaveShopInfo(updatedInfo) {
    setShopInfo(updatedInfo);
    setIsShopModalOpen(false);
    setNotice('Shop details saved.');
  }

  function handleSelectPaymentMethod(method) {
    setPaymentMethod(method);
    setBillError('');
    if (method !== 'Cash') {
      setAmountReceived('');
    }
  }

  function handleGenerateBill() {
    if (cartItems.length === 0) {
      setBillError('Please add at least one ice cream item before generating a bill.');
      return;
    }

    const normalizedItems = [];
    for (const item of cartItems) {
      const qty = Number(item.quantity);
      if (!Number.isInteger(qty) || qty < 1) {
        setBillError(`Please enter a valid quantity (1 or more) for "${item.name}".`);
        return;
      }
      normalizedItems.push({
        productId: item.productId,
        name: item.name,
        price: item.price,
        quantity: qty,
      });
    }

    const subtotal = currency.roundCurrency(
      normalizedItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
    );

    const parsedDiscount = discountInput === '' ? 0 : Number(discountInput);
    if (!Number.isFinite(parsedDiscount) || parsedDiscount < 0) {
      setBillError('Discount cannot be negative.');
      return;
    }
    if (parsedDiscount > subtotal) {
      setBillError('Discount cannot be greater than the subtotal.');
      return;
    }

    const discount = currency.roundCurrency(parsedDiscount);
    const grandTotal = currency.roundCurrency(Math.max(0, subtotal - discount));

    let received = null;
    let change = null;

    if (paymentMethod === 'Cash') {
      if (amountReceived === '') {
        setBillError('Please enter the cash amount received from the customer.');
        return;
      }
      const parsedReceived = Number(amountReceived);
      if (!Number.isFinite(parsedReceived) || parsedReceived < 0) {
        setBillError('Please enter a valid cash amount received.');
        return;
      }
      if (parsedReceived < grandTotal) {
        setBillError(
          `Cash received (${currency.formatINR(parsedReceived, true)}) is less than Grand Total (${currency.formatINR(grandTotal, true)}).`
        );
        return;
      }
      received = currency.roundCurrency(parsedReceived);
      change = currency.roundCurrency(received - grandTotal);
    }

    const newBill = {
      billNumber: storage.allocateBillNumber(),
      createdAt: new Date().toISOString(),
      shopInfo: { ...shopInfo },
      items: normalizedItems,
      subtotal,
      discount,
      grandTotal,
      paymentMethod,
      amountReceived: received,
      changeReturned: change,
    };

    setBills((prev) => [newBill, ...prev]);
    resetCurrentBill();
    setActiveReceipt(newBill);
  }

  return (
    <div className="app-shell">
      <Header
        shopName={shopInfo.name}
        currentTime={currentTime}
        activeView={activeView}
        onChangeView={setActiveView}
        onNewBill={handleNewBill}
        onOpenShopSettings={() => setIsShopModalOpen(true)}
        billCount={bills.length}
      />

      <main className="app-main">
        <DashboardStats
          todaySales={todaySales}
          todayBillCount={todayBillCount}
        />

        {notice && (
          <div className="toast-banner no-print" role="status">
            {notice}
          </div>
        )}

        {activeView === 'billing' ? (
          <div className="pos-workspace no-print">
            <MenuGrid
              products={products}
              cartItems={cartItems}
              onAddToCart={handleAddToCart}
              onOpenAddProduct={() => setProductModalState({ isOpen: true, product: null })}
              onOpenEditProduct={(product) => setProductModalState({ isOpen: true, product })}
            />

            <CartPanel
              cartItems={cartItems}
              discountInput={discountInput}
              onChangeDiscount={(val) => {
                setBillError('');
                setDiscountInput(val);
              }}
              paymentMethod={paymentMethod}
              onSelectPaymentMethod={handleSelectPaymentMethod}
              amountReceived={amountReceived}
              onChangeAmountReceived={(val) => {
                setBillError('');
                setAmountReceived(val);
              }}
              onUpdateQuantity={handleUpdateQuantity}
              onRemoveItem={handleRemoveItem}
              onClearCart={resetCurrentBill}
              onGenerateBill={handleGenerateBill}
              billError={billError}
            />
          </div>
        ) : (
          <BillHistory
            bills={bills}
            onViewBill={(bill) => setActiveReceipt(bill)}
            onBackToBilling={() => setActiveView('billing')}
          />
        )}
      </main>

      <ProductModal
        isOpen={productModalState.isOpen}
        product={productModalState.product}
        onClose={() => setProductModalState({ isOpen: false, product: null })}
        onSave={handleSaveProduct}
        onDelete={handleDeleteProduct}
      />

      <ShopSettingsModal
        isOpen={isShopModalOpen}
        shopInfo={shopInfo}
        onClose={() => setIsShopModalOpen(false)}
        onSave={handleSaveShopInfo}
      />

      <ReceiptModal
        bill={activeReceipt}
        onClose={() => setActiveReceipt(null)}
      />
    </div>
  );
};
