window.IceBill = window.IceBill || {};

(function () {
  const inrExactFormatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const inrCompactFormatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });

  function sanitizeAmount(value) {
    const num = Number(value);
    return Number.isFinite(num) ? num : 0;
  }

  function formatINR(value, exact = true) {
    const amount = sanitizeAmount(value);
    return exact ? inrExactFormatter.format(amount) : inrCompactFormatter.format(amount);
  }

  function roundCurrency(value) {
    return Math.round((sanitizeAmount(value) + Number.EPSILON) * 100) / 100;
  }

  window.IceBill.currency = {
    formatINR,
    roundCurrency,
  };
})();
