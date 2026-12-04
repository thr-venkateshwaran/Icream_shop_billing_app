window.IceBill = window.IceBill || {};

window.IceBill.CartPanel = function CartPanel({
  cartItems,
  discountInput,
  onChangeDiscount,
  paymentMethod,
  onSelectPaymentMethod,
  amountReceived,
  onChangeAmountReceived,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onGenerateBill,
  billError,
}) {
  const { formatINR, roundCurrency } = window.IceBill.currency;
  const { PaymentSection } = window.IceBill;

  const subtotal = roundCurrency(
    cartItems.reduce((sum, item) => {
      const qty = Number(item.quantity);
      const validQty = Number.isFinite(qty) && qty > 0 ? qty : 0;
      return sum + item.price * validQty;
    }, 0)
  );

  const rawDiscount = discountInput === '' ? 0 : Number(discountInput);
  const discountValid = Number.isFinite(rawDiscount) && rawDiscount >= 0 && rawDiscount <= subtotal;
  const effectiveDiscount = discountValid ? roundCurrency(rawDiscount) : 0;
  const grandTotal = roundCurrency(Math.max(0, subtotal - effectiveDiscount));

  let discountWarning = '';
  if (discountInput !== '') {
    if (!Number.isFinite(rawDiscount) || rawDiscount < 0) {
      discountWarning = 'Discount cannot be negative.';
    } else if (rawDiscount > subtotal) {
      discountWarning = 'Discount cannot exceed the subtotal.';
    }
  }

  return (
    <aside className="panel cart-panel" aria-label="Current Bill">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Current Bill</h2>
          <p className="panel-subtitle">
            {cartItems.length === 0
              ? 'No items added yet'
              : `${cartItems.reduce((s, i) => s + (Number(i.quantity) || 0), 0)} item(s)`}
          </p>
        </div>
        {cartItems.length > 0 && (
          <button
            type="button"
            className="btn btn-text-danger"
            onClick={onClearCart}
          >
            Clear Cart
          </button>
        )}
      </div>

      {cartItems.length === 0 ? (
        <div className="cart-empty">
          <p className="cart-empty-title">Your bill is empty</p>
          <p className="cart-empty-sub">Tap any ice cream card on the menu to add items.</p>
        </div>
      ) : (
        <div className="cart-items-list" role="region" aria-label="Bill items">
          <div className="cart-table-head">
            <span>Item</span>
            <span>Qty</span>
            <span className="text-right">Price</span>
            <span className="text-right">Total</span>
            <span aria-hidden="true" />
          </div>

          {cartItems.map((item) => {
            const qty = Number(item.quantity);
            const lineTotal = Number.isFinite(qty) && qty > 0 ? item.price * qty : 0;
            return (
              <div key={item.productId} className="cart-row" data-testid={`cart-item-${item.productId}`}>
                <div className="cart-item-info">
                  <span className="cart-item-name">{item.name}</span>
                  <span className="cart-item-unit-mobile">{formatINR(item.price, false)} each</span>
                </div>

                <div className="qty-control">
                  <button
                    type="button"
                    className="qty-btn"
                    onClick={() => onUpdateQuantity(item.productId, (Number(item.quantity) || 1) - 1)}
                    aria-label={`Decrease ${item.name} quantity`}
                  >
                    −
                  </button>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    className="qty-input"
                    value={item.quantity}
                    onChange={(e) => onUpdateQuantity(item.productId, e.target.value, true)}
                    onBlur={() => {
                      const parsed = parseInt(item.quantity, 10);
                      if (!Number.isFinite(parsed) || parsed < 1) {
                        onUpdateQuantity(item.productId, 1);
                      }
                    }}
                    aria-label={`${item.name} quantity`}
                  />
                  <button
                    type="button"
                    className="qty-btn"
                    onClick={() => onUpdateQuantity(item.productId, (Number(item.quantity) || 0) + 1)}
                    aria-label={`Increase ${item.name} quantity`}
                  >
                    +
                  </button>
                </div>

                <span className="cart-unit-price text-right">
                  {formatINR(item.price, false)}
                </span>

                <strong className="cart-line-total text-right">
                  {formatINR(lineTotal, true)}
                </strong>

                <button
                  type="button"
                  className="remove-item-btn"
                  onClick={() => onRemoveItem(item.productId)}
                  title={`Remove ${item.name}`}
                  aria-label={`Remove ${item.name}`}
                >
                  ×
                </button>
              </div>
            );
          })}
        </div>
      )}

      <div className="cart-summary">
        <div className="summary-row">
          <span>Subtotal</span>
          <span data-testid="cart-subtotal">{formatINR(subtotal, true)}</span>
        </div>

        <div className="summary-row discount-row">
          <label htmlFor="discount-input">Discount (₹)</label>
          <input
            id="discount-input"
            type="number"
            min="0"
            step="1"
            value={discountInput}
            onChange={(e) => onChangeDiscount(e.target.value)}
            placeholder="0"
            disabled={cartItems.length === 0}
          />
        </div>

        {discountWarning && (
          <p className="form-error" role="alert">{discountWarning}</p>
        )}

        <div className="summary-row grand-total-row">
          <span>Grand Total</span>
          <strong data-testid="cart-grand-total">{formatINR(grandTotal, true)}</strong>
        </div>
      </div>

      <PaymentSection
        paymentMethod={paymentMethod}
        onSelectPaymentMethod={onSelectPaymentMethod}
        amountReceived={amountReceived}
        onChangeAmountReceived={onChangeAmountReceived}
        grandTotal={grandTotal}
        hasItems={cartItems.length > 0}
      />

      {billError && (
        <p className="form-error bill-error" role="alert">{billError}</p>
      )}

      <button
        type="button"
        className="btn btn-primary btn-generate"
        onClick={onGenerateBill}
      >
        Generate Bill • {formatINR(grandTotal, true)}
      </button>
    </aside>
  );
};
