window.IceBill = window.IceBill || {};

window.IceBill.BillHistory = function BillHistory({ bills, onViewBill, onBackToBilling }) {
  const { formatINR } = window.IceBill.currency;
  const { formatDateTime } = window.IceBill.dateTime;

  return (
    <section className="panel history-panel no-print" aria-label="Bill History">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Bill History</h2>
          <p className="panel-subtitle">
            {bills.length === 0
              ? 'No bills generated yet'
              : `Showing ${bills.length} saved bill${bills.length === 1 ? '' : 's'}`}
          </p>
        </div>

        <button
          type="button"
          className="btn btn-soft"
          onClick={onBackToBilling}
        >
          Back to Billing
        </button>
      </div>

      {bills.length === 0 ? (
        <div className="empty-state">
          <p>Generated bills will appear here so you can view or print them anytime.</p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={onBackToBilling}
          >
            Create First Bill
          </button>
        </div>
      ) : (
        <div className="history-table-wrap">
          <table className="history-table">
            <thead>
              <tr>
                <th>Bill Number</th>
                <th>Date &amp; Time</th>
                <th>Payment Method</th>
                <th className="text-right">Total Amount</th>
                <th className="text-right">Receipt</th>
              </tr>
            </thead>
            <tbody>
              {bills.map((bill) => (
                <tr key={bill.billNumber}>
                  <td data-label="Bill Number">
                    <strong>{bill.billNumber}</strong>
                  </td>
                  <td data-label="Date & Time">{formatDateTime(bill.createdAt)}</td>
                  <td data-label="Payment Method">
                    <span className={`method-pill method-${bill.paymentMethod.toLowerCase()}`}>
                      {bill.paymentMethod}
                    </span>
                  </td>
                  <td data-label="Total Amount" className="text-right">
                    <strong>{formatINR(bill.grandTotal, true)}</strong>
                  </td>
                  <td data-label="Receipt" className="text-right">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => onViewBill(bill)}
                    >
                      View Receipt
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
