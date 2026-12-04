window.IceBill = window.IceBill || {};

window.IceBill.MenuGrid = function MenuGrid({
  products,
  cartItems,
  onAddToCart,
  onOpenAddProduct,
  onOpenEditProduct,
}) {
  const { ProductCard } = window.IceBill;

  function getCartQuantity(productId) {
    const found = cartItems.find((item) => item.productId === productId);
    return found ? found.quantity : 0;
  }

  return (
    <section className="panel menu-panel" aria-label="Ice Cream Menu">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Ice Cream Menu</h2>
          <p className="panel-subtitle">Click any flavor to add it to the bill</p>
        </div>
        <button
          type="button"
          className="btn btn-soft"
          onClick={onOpenAddProduct}
        >
          + Add Custom Product
        </button>
      </div>

      {products.length === 0 ? (
        <div className="empty-state">
          <p>No ice cream products yet. Add your first flavor to start billing.</p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={onOpenAddProduct}
          >
            + Add Product
          </button>
        </div>
      ) : (
        <div className="menu-grid">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              cartQuantity={getCartQuantity(product.id)}
              onAddToCart={onAddToCart}
              onEditProduct={onOpenEditProduct}
            />
          ))}
        </div>
      )}
    </section>
  );
};
