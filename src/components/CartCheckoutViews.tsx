import React, { useState } from 'react';
import { failedCoverUrls, formatMoney } from '../data/catalog';
import type { Book, CartItem, Order, SessionUser } from '../types/book';
import { generateOrderId, isValidPhone } from '../utils/security';

const MiniCover: React.FC<{ book: Book }> = ({ book }) => {
  const [failed, setFailed] = useState(() => !book.cover || failedCoverUrls.has(book.cover));
  const show = Boolean(book.cover) && !failed;
  const markFailed = () => {
    if (book.cover) failedCoverUrls.add(book.cover);
    setFailed(true);
  };
  return (
    <div className={`cover${show ? '' : ' no-img'}`}>
      {show && (
        <img
          src={book.cover}
          alt=""
          decoding="async"
          onError={markFailed}
          onLoad={(e) => {
            if (e.currentTarget.naturalWidth <= 1) markFailed();
          }}
        />
      )}
      <span className="cover-title">{book.title}</span>
    </div>
  );
};

interface CartViewProps {
  items: CartItem[];
  onChangeQty: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  onNavigate: (hash: string) => void;
}

export const CartView: React.FC<CartViewProps> = ({
  items,
  onChangeQty,
  onRemove,
  onNavigate,
}) => {
  const totalValue = items.reduce((t, i) => t + i.book.priceValue * i.qty, 0);
  const total = formatMoney(totalValue);

  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(href);
  };

  return (
    <div className="container" id="page-view">
      <div className="page">
        <h1 className="section-title">Shopping Cart</h1>
        {items.length === 0 ? (
          <div className="empty-state">
            <h2>Your cart is empty.</h2>
            <a href="#/" className="btn mt-20" onClick={(e) => handleNav(e, '#/')}>
              Go Shopping
            </a>
          </div>
        ) : (
          <>
            <div className="cart-list">
              {items.map(({ book, qty }) => {
                const link = `#/book/${encodeURIComponent(book.id)}`;
                return (
                  <div className="cart-row" key={book.id} data-id={book.id}>
                    <a href={link} className="cart-cover" onClick={(e) => handleNav(e, link)}>
                      <MiniCover book={book} />
                    </a>
                    <div className="cart-info">
                      <a className="cart-title" href={link} onClick={(e) => handleNav(e, link)}>
                        {book.title}
                      </a>
                      <p className="muted">
                        {book.authors[0] || ''} &middot; {book.topic}
                      </p>
                      <p>{book.price}</p>
                    </div>
                    <div className="cart-actions">
                      <div className="qty" role="group" aria-label="Quantity">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() => onChangeQty(book.id, -1)}
                        >
                          &minus;
                        </button>
                        <span>{qty}</span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() => onChangeQty(book.id, 1)}
                        >
                          +
                        </button>
                      </div>
                      <strong className="cart-sub">{formatMoney(book.priceValue * qty)}</strong>
                      <button
                        type="button"
                        className="link-btn"
                        aria-label={`Remove ${book.title} from cart`}
                        onClick={() => onRemove(book.id)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="summary">
              <div className="summary-row">
                <span>Subtotal</span>
                <span>{total}</span>
              </div>
              <div className="summary-row">
                <span>Shipping</span>
                <span>Free</span>
              </div>
              <div className="summary-row summary-total">
                <span>Total</span>
                <span>{total}</span>
              </div>
              <a
                href="#/checkout"
                className="btn btn-full mt-20"
                onClick={(e) => handleNav(e, '#/checkout')}
              >
                Proceed to Checkout
              </a>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

interface CheckoutViewProps {
  items: CartItem[];
  user: SessionUser | null;
  existingOrderIds: Set<string>;
  onPlaceOrder: (order: Order) => void;
  onNavigate: (hash: string) => void;
}

export const CheckoutView: React.FC<CheckoutViewProps> = ({
  items,
  user,
  existingOrderIds,
  onPlaceOrder,
  onNavigate,
}) => {
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [zip, setZip] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('MTN Mobile Money');
  const [paymentPhone, setPaymentPhone] = useState('');
  const [error, setError] = useState('');

  if (items.length === 0) {
    return null;
  }

  const totalValue = items.reduce((t, i) => t + i.book.priceValue * i.qty, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanAddress = address.trim();
    const cleanCity = city.trim();
    const cleanZip = zip.trim();
    const cleanPhone = paymentPhone.trim();

    if (!cleanName || !cleanEmail || !cleanAddress || !cleanCity || !cleanZip) {
      setError('Please complete all required shipping fields.');
      return;
    }
    if (!isValidPhone(cleanPhone)) {
      setError('Please enter a valid mobile-money phone number (at least 9 digits).');
      return;
    }

    const order: Order = {
      id: generateOrderId(existingOrderIds),
      createdAt: new Date().toISOString(),
      date: new Date().toLocaleDateString(),
      items: items.map((i) => ({
        id: i.book.id,
        title: i.book.title,
        price: i.book.priceValue,
        qty: i.qty,
      })),
      total: totalValue,
      status: 'Processing',
      customer: cleanName,
      email: cleanEmail,
      address: [cleanAddress, cleanCity, cleanZip].join(', '),
      paymentMethod,
      paymentPhone: cleanPhone,
      paymentStatus: 'Demo payment confirmed',
    };
    onPlaceOrder(order);
  };

  return (
    <div className="container" id="page-view">
      <div className="page">
        <h1 className="section-title">Checkout</h1>
        <p className="mb-20">
          <a
            className="btn btn-outline"
            href="#/cart"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('#/cart');
            }}
          >
            <span className="material-symbols-outlined" aria-hidden="true">
              arrow_back
            </span>{' '}
            Back to Cart
          </a>
        </p>
        <div className="checkout-grid">
          <form onSubmit={handleSubmit} onInput={() => error && setError('')}>
            <p className="notice">
              Demo checkout: no payment is taken. Continue without entering payment details.
            </p>
            {error && (
              <p className="notice error form-error" role="alert">
                {error}
              </p>
            )}
            <div className="panel">
              <h3>Shipping Information</h3>
              <div className="form-group">
                <label htmlFor="f-name">Full Name</label>
                <input
                  id="f-name"
                  name="name"
                  type="text"
                  required
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="f-email">Email Address</label>
                <input
                  id="f-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="f-address">Shipping Address</label>
                <textarea
                  id="f-address"
                  name="address"
                  rows={3}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="f-city">City</label>
                  <input
                    id="f-city"
                    name="city"
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="f-zip">Postal Code</label>
                  <input
                    id="f-zip"
                    name="zip"
                    type="text"
                    required
                    value={zip}
                    onChange={(e) => setZip(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="panel">
              <h3>Mobile Money Payment</h3>
              <p className="notice">
                Demo payment flow: select your mobile-money provider. No real charge is made in this
                prototype.
              </p>
              <div className="form-group">
                <label htmlFor="f-payment-method">Mobile-money provider</label>
                <select
                  id="f-payment-method"
                  name="paymentMethod"
                  required
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                >
                  <option value="MTN Mobile Money">MTN Mobile Money</option>
                  <option value="Airtel Money">Airtel Money</option>
                  <option value="Zamtel Money">Zamtel Money</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="f-paymentPhone">Mobile-money phone number</label>
                <input
                  id="f-paymentPhone"
                  name="paymentPhone"
                  type="tel"
                  required
                  inputMode="tel"
                  placeholder="e.g. 097 123 4567"
                  autoComplete="tel"
                  value={paymentPhone}
                  onChange={(e) => setPaymentPhone(e.target.value)}
                />
              </div>
              <p className="muted small">
                After confirmation, your order will appear in the Admin sales report in Kwacha.
              </p>
            </div>
            <button type="submit" className="btn btn-full">
              Confirm Mobile Money Order
            </button>
          </form>

          <aside>
            <div className="panel">
              <h3>Order Summary</h3>
              {items.map(({ book, qty }) => (
                <div className="order-summary-item" key={book.id}>
                  <span>
                    {book.title} &times; {qty}
                  </span>
                  <span>{formatMoney(book.priceValue * qty)}</span>
                </div>
              ))}
              <div className="order-summary-item summary-total">
                <span>Total</span>
                <span>{formatMoney(totalValue)}</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

interface OrderSuccessViewProps {
  orderId: string;
  user: SessionUser | null;
  onNavigate: (hash: string) => void;
}

export const OrderSuccessView: React.FC<OrderSuccessViewProps> = ({
  orderId,
  user,
  onNavigate,
}) => {
  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(href);
  };

  return (
    <div className="container" id="page-view">
      <div className="page">
        <div className="text-center success">
          <div className="success-mark">&#10003;</div>
          <h1>Order Confirmed!</h1>
          <p className="lead">
            Thank you for your purchase. Your order <strong>{orderId}</strong> has been received
            and is being processed.
          </p>
          <p className="muted">You can follow its status in your order history.</p>
          <div className="mt-20 btn-row">
            <a href="#/" className="btn" onClick={(e) => handleNav(e, '#/')}>
              Continue Shopping
            </a>
            <a
              href={user ? '#/dashboard' : '#/login'}
              className="btn btn-outline"
              onClick={(e) => handleNav(e, user ? '#/dashboard' : '#/login')}
            >
              View Order History
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
