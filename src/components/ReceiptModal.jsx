window.IceBill = window.IceBill || {};

window.IceBill.ReceiptModal = function ReceiptModal({ bill, onClose }) {
  const { formatINR } = window.IceBill.currency;
  const { formatDateTime } = window.IceBill.dateTime;
  const { downloadReceiptPdf } = window.IceBill.pdfReceipt;

  if (!bill) return null;

  const shop = bill.shopInfo || window.IceBill.DEFAULT_SHOP_INFO;

  function handlePrint() {
    window.print();
  }

  function handleSavePdf() {
    downloadReceiptPdf(bill);
  }

  return (
    <div className="modal-backdrop receipt-backdrop" role="dialog" aria-modal="true" aria-labelledby="receipt-modal-title">
      <div className="receipt-modal-shell">
        <div className="modal-header no-print">
          <h2 id="receipt-modal-title">Receipt • {bill.billNumber}</h2>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close receipt"
          >
            ×
          </button>
        </div>

        <div className="receipt-preview-scroll">
          <article className="thermal-receipt" id="printable-receipt">
            <header className="receipt-shop-header">
              <h3 className="receipt-shop-name">{shop.name || 'Chill Buddy'}</h3>
              {shop.address && <p className="receipt-shop-meta">{shop.address}</p>}
              {shop.phone && <p className="receipt-shop-meta">Ph: {shop.phone}</p>}
            </header>

            <div className="receipt-divider" />

            <div className="receipt-meta">
              <div className="receipt-kv">
                <span>Bill No:</span>
                <strong>{bill.billNumber}</strong>
              </div>
              <div className="receipt-kv">
                <span>Date:</span>
                <span>{formatDateTime(bill.createdAt)}</span>
              </div>
            </div>

            <div className="receipt-divider" />

            <table className="receipt-table">
              <thead>
                <tr>
                  <th className="col-item">Item</th>
                  <th className="col-qty">Qty</th>
                  <th className="col-rate">Rate</th>
                  <th className="col-total">Total</th>
                </tr>
              </thead>
              <tbody>
                {bill.items.map((item, idx) => (
                  <tr key={`${item.productId || idx}`}>
                    <td className="col-item">{item.name}</td>
                    <td className="col-qty">{item.quantity}</td>
                    <td className="col-rate">{formatINR(item.price, true)}</td>
                    <td className="col-total">{formatINR(item.price * item.quantity, true)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="receipt-divider" />

            <div className="receipt-totals">
              <div className="receipt-kv">
                <span>Subtotal</span>
                <span>{formatINR(bill.subtotal, true)}</span>
              </div>
              <div className="receipt-kv">
                <span>Discount</span>
                <span>- {formatINR(bill.discount, true)}</span>
              </div>
              <div className="receipt-kv receipt-grand">
                <strong>GRAND TOTAL</strong>
                <strong>{formatINR(bill.grandTotal, true)}</strong>
              </div>
            </div>

            <div className="receipt-divider" />

            <div className="receipt-payment">
              <div className="receipt-kv">
                <span>Payment Method</span>
                <strong>{bill.paymentMethod}</strong>
              </div>
              {bill.paymentMethod === 'Cash' && (
                <>
                  <div className="receipt-kv">
                    <span>Amount Received</span>
                    <span>{formatINR(bill.amountReceived, true)}</span>
                  </div>
                  <div className="receipt-kv">
                    <span>Change Returned</span>
                    <span>{formatINR(bill.changeReturned, true)}</span>
                  </div>
                </>
              )}
            </div>

            <div className="receipt-divider" />

            <footer className="receipt-footer">
              <p className="receipt-thanks">Thank you for visiting {shop.name || 'Chill Buddy'}!</p>
              <p className="receipt-sub-thanks">Have a sweet day!</p>
            </footer>
          </article>
        </div>

        <div className="receipt-actions no-print">
          <button type="button" className="btn btn-primary" onClick={handlePrint}>
            Print Receipt
          </button>
          <button type="button" className="btn btn-soft" onClick={handleSavePdf}>
            Save as PDF
          </button>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
