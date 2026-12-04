window.IceBill = window.IceBill || {};

window.IceBill.Header = function Header({
  shopName,
  currentTime,
  activeView,
  onChangeView,
  onNewBill,
  onOpenShopSettings,
  billCount,
}) {
  const { formatDateTime } = window.IceBill.dateTime;

  return (
    <header className="app-header no-print">
      <div className="header-brand">
        <div className="brand-logo" aria-hidden="true">
          <span className="scoop-icon">🍨</span>
        </div>
        <div className="brand-text">
          <div className="brand-title-row">
            <h1 className="shop-name">{shopName}</h1>
            <span className="app-badge">IceBill</span>
          </div>
          <p className="live-clock" aria-live="polite">
            {formatDateTime(currentTime, true)}
          </p>
        </div>
      </div>

      <div className="header-actions">
        <nav className="view-nav" aria-label="Main navigation">
          <button
            type="button"
            className={`nav-btn ${activeView === 'billing' ? 'active' : ''}`}
            onClick={() => onChangeView('billing')}
          >
            Billing
          </button>
          <button
            type="button"
            className={`nav-btn ${activeView === 'history' ? 'active' : ''}`}
            onClick={() => onChangeView('history')}
          >
            Bill History ({billCount})
          </button>
        </nav>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={onOpenShopSettings}
        >
          Shop Info
        </button>

        <button
          type="button"
          className="btn btn-primary"
          onClick={onNewBill}
        >
          + New Bill
        </button>
      </div>
    </header>
  );
};
