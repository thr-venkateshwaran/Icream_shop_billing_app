window.IceBill = window.IceBill || {};

window.IceBill.DashboardStats = function DashboardStats({ todaySales, todayBillCount }) {
  const { formatINR } = window.IceBill.currency;

  return (
    <section className="dashboard-stats no-print" aria-label="Today's summary">
      <div className="stat-card stat-sales">
        <span className="stat-label">Today&apos;s Total Sales</span>
        <strong className="stat-value" data-testid="today-total-sales">
          {formatINR(todaySales, false)}
        </strong>
      </div>

      <div className="stat-card stat-bills">
        <span className="stat-label">Today&apos;s Number of Bills</span>
        <strong className="stat-value" data-testid="today-bill-count">
          {todayBillCount}
        </strong>
      </div>
    </section>
  );
};
