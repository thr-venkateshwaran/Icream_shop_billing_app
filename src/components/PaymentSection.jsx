window.IceBill = window.IceBill || {};

window.IceBill.PaymentSection = function PaymentSection({
  paymentMethod,
  onSelectPaymentMethod,
  amountReceived,
  onChangeAmountReceived,
  grandTotal,
  hasItems,
}) {
  const { formatINR, roundCurrency } = window.IceBill.currency;
  const methods = ['Cash', 'UPI', 'Card'];

  const parsedReceived = Number(amountReceived);
  const hasCashInput = amountReceived !== '' && Number.isFinite(parsedReceived);
  const diff = hasCashInput ? roundCurrency(parsedReceived - grandTotal) : 0;
  const isCashShort = paymentMethod === 'Cash' && hasItems && hasCashInput && diff < 0;
  const changeToReturn = paymentMethod === 'Cash' && hasItems && hasCashInput && diff >= 0 ? diff : 0;

  return (
    <div className="payment-section">
      <h3 className="section-subheading">Payment Method</h3>

      <div className="payment-methods" role="radiogroup" aria-label="Payment Method">
        {methods.map((method) => (
          <button
            key={method}
            type="button"
            role="radio"
            aria-checked={paymentMethod === method}
            className={`payment-method-btn ${paymentMethod === method ? 'active' : ''}`}
            onClick={() => onSelectPaymentMethod(method)}
          >
            {method}
          </button>
        ))}
      </div>

      {paymentMethod === 'Cash' && (
        <div className="cash-box">
          <div className="form-group">
            <label htmlFor="cash-received-input">Amount Received (₹)</label>
            <input
              id="cash-received-input"
              type="number"
              min="0"
              step="1"
              value={amountReceived}
              onChange={(e) => onChangeAmountReceived(e.target.value)}
              placeholder={grandTotal > 0 ? String(grandTotal) : '0'}
            />
          </div>

          <div className="change-row">
            <span>Change to Return</span>
            <strong
              className={`change-value ${isCashShort ? 'short' : ''}`}
              data-testid="cash-change-value"
            >
              {isCashShort
                ? `Short by ${formatINR(Math.abs(diff), true)}`
                : formatINR(changeToReturn, true)}
            </strong>
          </div>
        </div>
      )}
    </div>
  );
};
