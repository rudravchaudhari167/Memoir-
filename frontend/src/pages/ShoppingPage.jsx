import { useEffect, useState } from 'react';
import { ModalDialog } from '../components/ModalDialog.jsx';

const SHOPPING_CATEGORIES = ['Groceries', 'Personal', 'Books', 'Electronics', 'College', 'Other'];

export function ShoppingPage({
  items,
  autoOpenAdd,
  onClearAutoOpen,
  onCreateItem,
  onToggleItem,
  onDeleteItem,
}) {
  const [keyword, setKeyword] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All Categories');

  const [formOpen, setFormOpen] = useState(false);
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [category, setCategory] = useState('Groceries');
  const [estimatedPrice, setEstimatedPrice] = useState('0.0');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (autoOpenAdd) {
      openAddModal();
      onClearAutoOpen?.();
    }
  }, [autoOpenAdd, onClearAutoOpen]);

  const openAddModal = () => {
    setName('');
    setQuantity('1');
    setCategory('Groceries');
    setEstimatedPrice('0.0');
    setFormError('');
    setFormOpen(true);
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setFormError('Item name cannot be empty.');
      return;
    }
    const qty = Number.parseInt(quantity, 10);
    if (!Number.isFinite(qty) || qty < 1) {
      setFormError('Quantity must be at least 1.');
      return;
    }
    const price = Number.parseFloat(estimatedPrice);
    try {
      await onCreateItem({
        name: name.trim(),
        quantity: qty,
        category,
        estimatedPrice: Number.isFinite(price) && price >= 0 ? price : 0,
      });
      setFormOpen(false);
    } catch (err) {
      setFormError(err.message);
    }
  };

  const pendingCount = items.filter((it) => !it.purchased).length;
  const purchasedCount = items.filter((it) => it.purchased).length;
  const pendingEstimate = items
    .filter((it) => !it.purchased)
    .reduce((acc, it) => acc + (Number(it.estimatedPrice) || 0) * (Number(it.quantity) || 1), 0);

  const visibleItems = items.filter((it) => {
    if (categoryFilter !== 'All Categories' && it.category?.toLowerCase() !== categoryFilter.toLowerCase()) {
      return false;
    }
    if (keyword.trim()) {
      const kw = keyword.toLowerCase().trim();
      const hay = `${it.name} ${it.category}`.toLowerCase();
      if (!hay.includes(kw)) return false;
    }
    return true;
  });

  return (
    <div className="page-container">
      <header className="page-header">
        <div>
          <h1 className="page-title">Shopping List</h1>
          <p className="page-subtitle">Little things needed for daily living.</p>
        </div>
        <button type="button" className="btn btn-terracotta" onClick={openAddModal}>
          + Add Shopping Item
        </button>
      </header>

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.85rem',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem' }}>
          <span className="pill pill-tan">Total Items: {items.length}</span>
          <span className="pill pill-rose">Pending: {pendingCount}</span>
          <span className="pill pill-olive">Purchased: {purchasedCount}</span>
          <span className="pill pill-tan">Est. Pending: ₹{pendingEstimate.toFixed(2)}</span>
        </div>

        <search>
          <form className="filter-bar" onSubmit={(e) => e.preventDefault()} style={{ padding: '0.5rem 0.85rem' }}>
            <div className="filter-field">
              <label htmlFor="shop-search">Search</label>
              <input
                id="shop-search"
                type="search"
                className="vintage-input"
                placeholder="Item name..."
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
              />
            </div>

            <div className="filter-field">
              <label htmlFor="shop-cat">Category</label>
              <select
                id="shop-cat"
                className="vintage-select"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="All Categories">All Categories</option>
                {SHOPPING_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </form>
        </search>
      </div>

      {visibleItems.length === 0 ? (
        <div className="empty-state">
          No shopping items match. Click &ldquo;+ Add Shopping Item&rdquo; to add one!
        </div>
      ) : (
        <ul role="list" style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          {visibleItems.map((item) => (
            <li
              key={item.id}
              className="vintage-card"
              style={{
                padding: '0.85rem 1.15rem',
                background: item.purchased ? '#f6eee2' : 'var(--card-bg)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '1rem',
              }}
            >
              <label className="check-label">
                <input
                  type="checkbox"
                  checked={item.purchased}
                  onChange={() => onToggleItem(item.id)}
                />
                <span style={{ display: 'flex', flexDirection: 'column' }}>
                  <strong
                    className={item.purchased ? 'is-struck' : ''}
                    style={{ fontSize: '0.98rem' }}
                  >
                    {item.name}
                  </strong>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Qty: {item.quantity} | Category: {item.category}
                    {item.estimatedPrice > 0 ? ` | Est. ₹${Number(item.estimatedPrice).toFixed(2)}` : ''}
                  </span>
                </span>
              </label>

              <button
                type="button"
                className="btn btn-danger-ghost btn-sm"
                onClick={() => onDeleteItem(item.id)}
                aria-label={`Delete ${item.name}`}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}

      <ModalDialog open={formOpen} onClose={() => setFormOpen(false)} title="Add Shopping Item" maxWidth="440px">
        <form onSubmit={handleCreateSubmit} noValidate>
          <div className="field-group">
            <label htmlFor="shop-item-name" className="field-label">
              Item Name <span aria-hidden="true">*</span>
            </label>
            <input
              id="shop-item-name"
              type="text"
              className="vintage-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '0.75rem' }}>
            <div className="field-group">
              <label htmlFor="shop-item-qty" className="field-label">
                Quantity
              </label>
              <input
                id="shop-item-qty"
                type="text"
                inputMode="numeric"
                className="vintage-input"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
              />
            </div>

            <div className="field-group">
              <label htmlFor="shop-item-price" className="field-label">
                Est. Price (₹)
              </label>
              <input
                id="shop-item-price"
                type="text"
                inputMode="decimal"
                className="vintage-input"
                value={estimatedPrice}
                onChange={(e) => setEstimatedPrice(e.target.value)}
              />
            </div>
          </div>

          <div className="field-group">
            <label htmlFor="shop-item-cat" className="field-label">
              Category
            </label>
            <select
              id="shop-item-cat"
              className="vintage-select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {SHOPPING_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {formError && (
            <p className="field-error" role="alert" style={{ marginBlockEnd: '0.75rem' }}>
              <span aria-hidden="true">⚠</span> {formError}
            </p>
          )}

          <div className="dialog-footer">
            <button type="button" className="btn btn-secondary" onClick={() => setFormOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-terracotta">
              Add Item
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
