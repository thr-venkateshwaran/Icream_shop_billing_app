window.IceBill = window.IceBill || {};

window.IceBill.ShopSettingsModal = function ShopSettingsModal({
  isOpen,
  shopInfo,
  onClose,
  onSave,
}) {
  const { useState, useEffect } = React;

  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setName(shopInfo.name || '');
      setAddress(shopInfo.address || '');
      setPhone(shopInfo.phone || '');
      setError('');
    }
  }, [isOpen, shopInfo]);

  if (!isOpen) return null;

  function handleSubmit(e) {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedAddress = address.trim();
    const trimmedPhone = phone.trim();

    if (!trimmedName) {
      setError('Shop name cannot be empty.');
      return;
    }

    if (trimmedPhone && !/^[+\d\s()-]{6,20}$/.test(trimmedPhone)) {
      setError('Please enter a valid phone number.');
      return;
    }

    onSave({
      name: trimmedName,
      address: trimmedAddress,
      phone: trimmedPhone,
    });
  }

  return (
    <div className="modal-backdrop no-print" role="dialog" aria-modal="true" aria-labelledby="shop-settings-title">
      <div className="modal-card">
        <div className="modal-header">
          <h2 id="shop-settings-title">Shop Information</h2>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close shop settings"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form" noValidate>
          <p className="modal-helper">
            These details automatically appear on every printed and PDF receipt.
          </p>

          <div className="form-group">
            <label htmlFor="shop-name-input">Shop Name</label>
            <input
              id="shop-name-input"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Chill Buddy"
              autoFocus
            />
          </div>

          <div className="form-group">
            <label htmlFor="shop-address-input">Shop Address</label>
            <textarea
              id="shop-address-input"
              rows="2"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g., 14 Creamery Lane, MG Road, Bengaluru"
            />
          </div>

          <div className="form-group">
            <label htmlFor="shop-phone-input">Phone Number</label>
            <input
              id="shop-phone-input"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g., +91 98765 43210"
            />
          </div>

          {error && <p className="form-error" role="alert">{error}</p>}

          <div className="modal-actions modal-actions-end">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save Shop Details
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
