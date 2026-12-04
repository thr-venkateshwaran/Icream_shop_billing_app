window.IceBill = window.IceBill || {};

window.IceBill.ProductModal = function ProductModal({
  isOpen,
  product,
  onClose,
  onSave,
  onDelete,
}) {
  const { useState, useEffect } = React;
  const palette = window.IceBill.FLAVOR_PALETTE || [];
  const isEditing = Boolean(product);

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [colorKey, setColorKey] = useState('custom');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setName(product ? product.name : '');
      setPrice(product ? String(product.price) : '');
      setColorKey(product && product.colorKey ? product.colorKey : 'custom');
      setError('');
    }
  }, [isOpen, product]);

  if (!isOpen) return null;

  function handleSubmit(e) {
    e.preventDefault();
    const trimmedName = name.trim();
    const numericPrice = Number(price);

    if (!trimmedName) {
      setError('Please enter a product name.');
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setError('Please enter a valid price greater than ₹0.');
      return;
    }

    onSave({
      id: product ? product.id : `prod-${Date.now()}`,
      name: trimmedName,
      price: Math.round((numericPrice + Number.EPSILON) * 100) / 100,
      colorKey,
    });
  }

  return (
    <div className="modal-backdrop no-print" role="dialog" aria-modal="true" aria-labelledby="product-modal-title">
      <div className="modal-card">
        <div className="modal-header">
          <h2 id="product-modal-title">
            {isEditing ? 'Edit Product' : 'Add Custom Product'}
          </h2>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form" noValidate>
          <div className="form-group">
            <label htmlFor="product-name-input">Product Name</label>
            <input
              id="product-name-input"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Belgian Dark Chocolate"
              autoFocus
            />
          </div>

          <div className="form-group">
            <label htmlFor="product-price-input">Price (₹)</label>
            <input
              id="product-price-input"
              type="number"
              min="1"
              step="1"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="e.g., 90"
            />
          </div>

          <div className="form-group">
            <span className="field-label">Card Color</span>
            <div className="color-picker-row">
              {palette.map((swatch) => (
                <button
                  key={swatch.id}
                  type="button"
                  className={`color-swatch ${colorKey === swatch.id ? 'selected' : ''}`}
                  style={{ backgroundColor: swatch.bg, borderColor: swatch.dot }}
                  onClick={() => setColorKey(swatch.id)}
                  title={swatch.id}
                  aria-label={`Color ${swatch.id}`}
                >
                  <span className="swatch-dot" style={{ backgroundColor: swatch.dot }} />
                </button>
              ))}
            </div>
          </div>

          {error && <p className="form-error" role="alert">{error}</p>}

          <div className="modal-actions">
            {isEditing && (
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => onDelete(product.id)}
              >
                Remove Product
              </button>
            )}
            <div className="modal-actions-right">
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {isEditing ? 'Save Changes' : 'Add Product'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
