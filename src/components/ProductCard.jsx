window.IceBill = window.IceBill || {};

window.IceBill.ProductCard = function ProductCard({
  product,
  cartQuantity,
  onAddToCart,
  onEditProduct,
}) {
  const { formatINR } = window.IceBill.currency;
  const palette = window.IceBill.FLAVOR_PALETTE || [];
  const color = palette.find((p) => p.id === product.colorKey) || palette[palette.length - 1] || {
    bg: '#FCEAF4',
    accent: '#DF85B5',
    dot: '#DB2777',
  };

  function handleEditClick(e) {
    e.stopPropagation();
    onEditProduct(product);
  }

  return (
    <div
      className={`product-card ${cartQuantity > 0 ? 'in-cart' : ''}`}
      style={{
        backgroundColor: color.bg,
        borderColor: cartQuantity > 0 ? color.dot : color.accent,
      }}
      onClick={() => onAddToCart(product)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onAddToCart(product);
        }
      }}
      aria-label={`Add ${product.name}, ${formatINR(product.price, false)} to bill`}
    >
      <div className="product-card-top">
        <span
          className="flavor-dot"
          style={{ backgroundColor: color.dot }}
          aria-hidden="true"
        />
        <div className="product-card-controls">
          {cartQuantity > 0 && (
            <span className="cart-qty-badge" title={`${cartQuantity} in current bill`}>
              {cartQuantity} in bill
            </span>
          )}
          <button
            type="button"
            className="icon-edit-btn"
            onClick={handleEditClick}
            title={`Edit ${product.name}`}
            aria-label={`Edit ${product.name}`}
          >
            Edit
          </button>
        </div>
      </div>

      <div className="product-card-body">
        <h3 className="product-name">{product.name}</h3>
        <p className="product-price">{formatINR(product.price, false)}</p>
      </div>

      <div className="product-card-footer">
        <span className="add-hint">+ Tap to add</span>
      </div>
    </div>
  );
};
