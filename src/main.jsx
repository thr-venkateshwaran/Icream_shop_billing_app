(function () {
  const rootEl = document.getElementById('root');
  if (!rootEl) return;
  const root = ReactDOM.createRoot(rootEl);
  const { App } = window.IceBill;
  root.render(<App />);
})();
