import React, { useMemo, useRef, useState } from 'react';
import { formatMoney, makeBook, TOPICS } from '../data/catalog';
import type { Book, Order } from '../types/book';
import { reportOrders } from '../utils/reporting';
import { compressImageFile, sanitizeImageUrl } from '../utils/security';
import { useFocusTrap } from '../utils/useFocusTrap';

interface AdminViewProps {
  library: Book[];
  orders: Order[];
  onSaveBook: (book: Book, isEdit: boolean) => { ok: boolean; error?: string };
  onDeleteBook: (id: string) => void;
}

export const AdminView: React.FC<AdminViewProps> = ({
  library,
  orders,
  onSaveBook,
  onDeleteBook,
}) => {
  const [tab, setTab] = useState<'overview' | 'inventory' | 'orders'>('overview');
  const [inventoryQuery, setInventoryQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Book | null>(null);

  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [topic, setTopic] = useState(TOPICS[0].name);
  const [price, setPrice] = useState('');
  const [year, setYear] = useState('');
  const [isbn, setIsbn] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const modalCardRef = useRef<HTMLFormElement>(null);
  const deleteCardRef = useRef<HTMLDivElement>(null);

  useFocusTrap(modalOpen, modalCardRef, () => setModalOpen(false));
  useFocusTrap(Boolean(deleteTarget), deleteCardRef, () => setDeleteTarget(null));

  const sales = useMemo(
    () => orders.reduce((t, o) => t + Number(o.total || 0), 0),
    [orders]
  );
  const report = useMemo(() => reportOrders(orders), [orders]);

  const filteredInventory = useMemo(() => {
    const tokens = inventoryQuery.toLowerCase().trim().split(/\s+/).filter(Boolean);
    if (!tokens.length) return library;
    return library.filter((b) => {
      const haystack = [b.title, b.authors[0], b.topic, b.isbn, b.description, b.price]
        .join(' ')
        .toLowerCase();
      return tokens.every((tok) => haystack.includes(tok));
    });
  }, [library, inventoryQuery]);

  const openAddModal = () => {
    setEditingBook(null);
    setTitle('');
    setAuthor('');
    setTopic(TOPICS[0].name);
    setPrice('');
    setYear('');
    setIsbn('');
    setCoverUrl('');
    setDescription('');
    setFormError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
    setModalOpen(true);
  };

  const openEditModal = (book: Book) => {
    setEditingBook(book);
    setTitle(book.title || '');
    setAuthor(book.authors[0] || '');
    setTopic(book.topic || TOPICS[0].name);
    setPrice(String(book.priceValue || ''));
    setYear(book.year || '');
    setIsbn(book.isbn || '');
    setCoverUrl(book.cover && !book.cover.startsWith('data:') ? book.cover : '');
    setDescription(book.description || '');
    setFormError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;

    const cleanTitle = title.trim();
    const cleanAuthor = author.trim();
    const parsedPrice = parseFloat(price.trim());

    if (!cleanTitle || !cleanAuthor) {
      setFormError('Title and Author / Brand are required.');
      return;
    }
    if (!(parsedPrice > 0)) {
      setFormError('Enter a price above 0.');
      return;
    }
    const rawCoverUrl = coverUrl.trim();
    if (rawCoverUrl && !sanitizeImageUrl(rawCoverUrl)) {
      setFormError('Enter a valid http(s) image URL.');
      return;
    }

    setSaving(true);
    try {
      const file = fileInputRef.current?.files?.[0];
      let uploadedCover = '';
      if (file) {
        uploadedCover = await compressImageFile(file);
      }

      const nextBook = makeBook({
        id: editingBook?.id,
        title: cleanTitle,
        author: cleanAuthor,
        topic,
        price: parsedPrice,
        year: year.trim(),
        isbn: isbn.trim(),
        cover: uploadedCover || rawCoverUrl || editingBook?.cover || '',
        description: description.trim(),
      });

      if (!editingBook && library.some((b) => b.id === nextBook.id)) {
        setFormError('An item with that ISBN or SKU already exists.');
        return;
      }

      const result = onSaveBook(nextBook, Boolean(editingBook));
      if (!result.ok) {
        setFormError(result.error || 'Could not save item.');
        return;
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not read the image file.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container" id="page-view">
      <div className="page">
        <h1 className="section-title">Admin</h1>
        <div className="dash-grid">
          <aside className="sidebar">
            {(['overview', 'inventory', 'orders'] as const).map((key) => (
              <button
                key={key}
                type="button"
                className={`side-link${tab === key ? ' active' : ''}`}
                onClick={() => setTab(key)}
              >
                {key === 'overview' ? 'Overview' : key === 'inventory' ? 'Inventory' : 'Orders'}
              </button>
            ))}
          </aside>

          <section>
            {tab === 'overview' && (
              <>
                <h2 className="mb-20">Store Overview</h2>
                <div className="stats">
                  <div className="stat-card">
                    <p>All-time Revenue</p>
                    <div className="stat-val">{formatMoney(sales)}</div>
                  </div>
                  <div className="stat-card">
                    <p>Today&rsquo;s Revenue</p>
                    <div className="stat-val">{formatMoney(report.dailyRevenue)}</div>
                    <small className="muted">
                      {report.daily.length} order{report.daily.length === 1 ? '' : 's'}
                    </small>
                  </div>
                  <div className="stat-card">
                    <p>This Month&rsquo;s Revenue</p>
                    <div className="stat-val">{formatMoney(report.monthlyRevenue)}</div>
                    <small className="muted">
                      {report.monthly.length} order{report.monthly.length === 1 ? '' : 's'}
                    </small>
                  </div>
                  <div className="stat-card">
                    <p>Total Inventory</p>
                    <div className="stat-val">{library.length}</div>
                  </div>
                </div>
                <div className="report-grid mt-20">
                  <div className="panel">
                    <h3>Daily Revenue &mdash; Last 7 Days</h3>
                    <div className="report-list">
                      {report.lastSeven.map((r) => (
                        <div className="report-row" key={r.label}>
                          <span>
                            {r.label} <small className="muted">({r.orders} orders)</small>
                          </span>
                          <strong>{formatMoney(r.revenue)}</strong>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="panel">
                    <h3>Monthly Revenue &mdash; Last 6 Months</h3>
                    <div className="report-list">
                      {report.lastSixMonths.map((r) => (
                        <div className="report-row" key={r.label}>
                          <span>
                            {r.label} <small className="muted">({r.orders} orders)</small>
                          </span>
                          <strong>{formatMoney(r.revenue)}</strong>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}

            {tab === 'inventory' && (
              <>
                <div className="admin-head">
                  <h2>Inventory Management</h2>
                  <button type="button" className="btn" onClick={openAddModal}>
                    + Add Item
                  </button>
                </div>
                <p className="muted mb-20">
                  Manage books, Back to School products, Stationery, Office Furniture, and every
                  other catalog category.
                </p>
                <div className="admin-search form-group">
                  <label htmlFor="admin-inventory-search">Search inventory</label>
                  <input
                    id="admin-inventory-search"
                    type="search"
                    value={inventoryQuery}
                    onChange={(e) => setInventoryQuery(e.target.value)}
                    placeholder="Search by item, brand, category, SKU, or description"
                    autoComplete="off"
                  />
                </div>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Photo</th>
                        <th>Title</th>
                        <th>Author / Brand</th>
                        <th>Category</th>
                        <th>Price</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredInventory.length > 0 ? (
                        filteredInventory.map((b) => (
                          <tr key={b.id} data-id={b.id}>
                            <td>
                              {b.cover ? (
                                <img
                                  className="admin-thumb"
                                  src={b.cover}
                                  alt=""
                                  loading="lazy"
                                  decoding="async"
                                />
                              ) : (
                                <span className="muted">No photo</span>
                              )}
                            </td>
                            <td>{b.title}</td>
                            <td>{b.authors[0] || ''}</td>
                            <td>{b.topic}</td>
                            <td>{b.price}</td>
                            <td>
                              <div className="btn-row">
                                <button
                                  type="button"
                                  className="link-btn"
                                  onClick={() => openEditModal(b)}
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  className="link-btn"
                                  onClick={() => setDeleteTarget(b)}
                                >
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={6} className="empty-state">
                            <strong>No matching inventory items</strong>
                            <br />
                            <span className="muted">Try a different search term.</span>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {modalOpen && (
                  <div
                    className="modal"
                    id="book-modal"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="book-modal-title"
                    onClick={(e) => {
                      if (e.target === e.currentTarget) setModalOpen(false);
                    }}
                  >
                    <form
                      ref={modalCardRef}
                      className="form-container"
                      onSubmit={handleSave}
                      onInput={() => formError && setFormError('')}
                    >
                      <h3 className="mb-20" id="book-modal-title">
                        {editingBook ? 'Edit Item' : 'Add New Item'}
                      </h3>
                      {formError && (
                        <p className="notice error form-error" role="alert">
                          {formError}
                        </p>
                      )}
                      <div className="form-group">
                        <label htmlFor="f-title">Title / Item name</label>
                        <input
                          id="f-title"
                          name="title"
                          type="text"
                          required
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                        />
                      </div>
                      <div className="form-group">
                        <label htmlFor="f-author">Author / Brand</label>
                        <input
                          id="f-author"
                          name="author"
                          type="text"
                          required
                          value={author}
                          onChange={(e) => setAuthor(e.target.value)}
                        />
                      </div>
                      <div className="form-group">
                        <label htmlFor="f-topic">Category</label>
                        <select
                          id="f-topic"
                          name="topic"
                          value={topic}
                          onChange={(e) => setTopic(e.target.value)}
                        >
                          {TOPICS.map((t) => (
                            <option key={t.name} value={t.name}>
                              {t.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="form-row">
                        <div className="form-group">
                          <label htmlFor="f-price">Price (K)</label>
                          <input
                            id="f-price"
                            name="price"
                            type="number"
                            required
                            min="0.01"
                            step="0.01"
                            value={price}
                            onChange={(e) => setPrice(e.target.value)}
                          />
                        </div>
                        <div className="form-group">
                          <label htmlFor="f-year">Year (optional)</label>
                          <input
                            id="f-year"
                            name="year"
                            type="number"
                            min="0"
                            max="2100"
                            value={year}
                            onChange={(e) => setYear(e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="form-group">
                        <label htmlFor="f-isbn">ISBN / SKU (optional)</label>
                        <input
                          id="f-isbn"
                          name="isbn"
                          type="text"
                          value={isbn}
                          onChange={(e) => setIsbn(e.target.value)}
                        />
                      </div>
                      <div className="form-group">
                        <label htmlFor="f-cover">Cover image URL (optional)</label>
                        <input
                          id="f-cover"
                          name="cover"
                          type="url"
                          value={coverUrl}
                          onChange={(e) => setCoverUrl(e.target.value)}
                        />
                      </div>
                      <div className="form-group">
                        <label htmlFor="f-cover-file">Upload cover photo</label>
                        <input
                          ref={fileInputRef}
                          id="f-cover-file"
                          name="coverFile"
                          type="file"
                          accept="image/*"
                        />
                        <small className="muted">
                          Upload a JPG, PNG, WebP, or GIF. The image is stored in this browser for
                          the catalog card.
                        </small>
                      </div>
                      <div className="form-group">
                        <label htmlFor="f-description">Description</label>
                        <textarea
                          id="f-description"
                          name="description"
                          rows={3}
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                        />
                      </div>
                      <div className="btn-row">
                        <button type="submit" className="btn" disabled={saving}>
                          Save Item
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline"
                          onClick={() => setModalOpen(false)}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {deleteTarget && (
                  <div
                    className="modal"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="delete-modal-title"
                    onClick={(e) => {
                      if (e.target === e.currentTarget) setDeleteTarget(null);
                    }}
                  >
                    <div ref={deleteCardRef} className="form-container">
                      <h3 className="mb-20" id="delete-modal-title">
                        Delete &ldquo;{deleteTarget.title}&rdquo;?
                      </h3>
                      <p className="muted mb-20">
                        This will remove the item from the store catalog.
                      </p>
                      <div className="btn-row">
                        <button
                          type="button"
                          className="btn"
                          onClick={() => {
                            onDeleteBook(deleteTarget.id);
                            setDeleteTarget(null);
                          }}
                        >
                          Delete
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline"
                          onClick={() => setDeleteTarget(null)}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            {tab === 'orders' && (
              <>
                <h2 className="mb-20">Order Tracking</h2>
                {orders.length > 0 ? (
                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>Order ID</th>
                          <th>Customer</th>
                          <th>Date</th>
                          <th>Total</th>
                          <th>Mobile Money</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders
                          .slice()
                          .reverse()
                          .map((o) => (
                            <tr key={o.id}>
                              <td>{o.id}</td>
                              <td>{o.customer}</td>
                              <td>{o.date}</td>
                              <td>{formatMoney(o.total)}</td>
                              <td>
                                {o.paymentMethod || '\u2014'}
                                <br />
                                <small className="muted">{o.paymentPhone || ''}</small>
                              </td>
                              <td>{o.status}</td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p>No orders yet.</p>
                )}
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
