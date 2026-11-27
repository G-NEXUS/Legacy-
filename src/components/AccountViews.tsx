import React, { useEffect, useState } from 'react';
import { formatMoney } from '../data/catalog';
import type { Order, SavedAddress, SessionUser } from '../types/book';
import { generateId } from '../utils/security';
import { store } from '../utils/storage';

function addressKey(user: SessionUser): string {
  return `legacy-addresses:${user.email}`;
}

interface DashboardViewProps {
  user: SessionUser;
  orders: Order[];
  onNavigate: (hash: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ user, orders, onNavigate }) => {
  const [tab, setTab] = useState<'orders' | 'addresses'>('orders');
  const [addresses, setAddresses] = useState<SavedAddress[]>(() =>
    store.get<SavedAddress[]>(addressKey(user), [])
  );
  const [label, setLabel] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [zip, setZip] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    setAddresses(store.get<SavedAddress[]>(addressKey(user), []));
  }, [user]);

  const userOrders = orders.filter((o) => o.email === user.email).slice().reverse();

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim() || !address.trim() || !city.trim() || !zip.trim()) {
      setFormError('Please fill in all address fields.');
      return;
    }
    const next = [
      ...addresses,
      {
        id: generateId('a'),
        label: label.trim(),
        address: address.trim(),
        city: city.trim(),
        zip: zip.trim(),
      },
    ];
    store.set(addressKey(user), next);
    setAddresses(next);
    setLabel('');
    setAddress('');
    setCity('');
    setZip('');
    setFormError('');
  };

  const handleDeleteAddress = (id: string) => {
    const next = addresses.filter((a) => a.id !== id);
    store.set(addressKey(user), next);
    setAddresses(next);
  };

  return (
    <div className="container" id="page-view">
      <div className="page">
        <h1 className="section-title">Home</h1>
        <div className="dash-grid">
          <aside className="sidebar">
            <button
              type="button"
              className={`side-link${tab === 'orders' ? ' active' : ''}`}
              onClick={() => setTab('orders')}
            >
              Order History
            </button>
            <button
              type="button"
              className={`side-link${tab === 'addresses' ? ' active' : ''}`}
              onClick={() => setTab('addresses')}
            >
              Saved Addresses
            </button>
            <button
              type="button"
              className="side-link"
              onClick={() => onNavigate('#/profile')}
            >
              Profile Details
            </button>
          </aside>

          <section>
            {tab === 'orders' ? (
              <>
                <h2 className="mb-20">Order History</h2>
                {userOrders.length === 0 ? (
                  <>
                    <p>No orders found.</p>
                    <a
                      href="#/"
                      className="btn mt-20"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate('#/');
                      }}
                    >
                      Start Shopping
                    </a>
                  </>
                ) : (
                  userOrders.map((o) => (
                    <div className="order-card" key={o.id}>
                      <div className="order-header">
                        <div>
                          <strong>Order {o.id}</strong>
                          <br />
                          <span className="muted small">Placed on {o.date}</span>
                        </div>
                        <span className="status-badge">{o.status}</span>
                      </div>
                      <ul className="order-lines">
                        {o.items.map((i, idx) => (
                          <li key={`${o.id}-${i.id}-${idx}`}>
                            {i.title} &times; {i.qty}
                          </li>
                        ))}
                      </ul>
                      <div className="order-foot">
                        <span>{o.items.reduce((n, i) => n + i.qty, 0)} items</span>
                        <strong className="accent">{formatMoney(o.total)}</strong>
                      </div>
                    </div>
                  ))
                )}
              </>
            ) : (
              <>
                <h2 className="mb-20">Saved Addresses</h2>
                {addresses.length > 0 ? (
                  addresses.map((a) => (
                    <div className="order-card" key={a.id} data-id={a.id}>
                      <p>
                        <strong>{a.label}</strong>
                      </p>
                      <p>
                        {a.address}, {a.city} {a.zip}
                      </p>
                      <button
                        type="button"
                        className="link-btn mt-20"
                        onClick={() => handleDeleteAddress(a.id)}
                      >
                        Delete
                      </button>
                    </div>
                  ))
                ) : (
                  <p>No saved addresses yet.</p>
                )}

                <form
                  className="panel mt-20"
                  onSubmit={handleAddAddress}
                  onInput={() => formError && setFormError('')}
                >
                  <h3>Add New Address</h3>
                  {formError && (
                    <p className="notice error form-error" role="alert">
                      {formError}
                    </p>
                  )}
                  <div className="form-group">
                    <label htmlFor="f-label">Label (e.g. Home)</label>
                    <input
                      id="f-label"
                      name="label"
                      type="text"
                      required
                      value={label}
                      onChange={(e) => setLabel(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="f-address">Address</label>
                    <input
                      id="f-address"
                      name="address"
                      type="text"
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
                  <button type="submit" className="btn">
                    + Add Address
                  </button>
                </form>
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

interface ProfileViewProps {
  user: SessionUser;
  onUpdateName: (name: string) => void;
  onLogout: () => void;
  onNavigate: (hash: string) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  user,
  onUpdateName,
  onLogout,
  onNavigate,
}) => {
  const [name, setName] = useState(user.name);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setName(user.name);
  }, [user.name]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = name.trim();
    if (!clean) {
      setError('Full name cannot be empty.');
      return;
    }
    onUpdateName(clean);
    setError('');
    setNotice('Profile updated.');
  };

  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(href);
  };

  return (
    <div className="container" id="page-view">
      <div className="page">
        <h1 className="section-title">Profile</h1>
        <p className="lead">Your profile details and account controls.</p>
        <p className="mb-20">
          <a className="btn btn-outline" href="#/" onClick={(e) => handleNav(e, '#/')}>
            &larr; Home
          </a>
        </p>
        <div className="profile-grid">
          <form
            className="panel"
            onSubmit={handleSubmit}
            onInput={() => {
              if (error) setError('');
              if (notice) setNotice('');
            }}
          >
            <h2 className="mb-20">Personal details</h2>
            {notice && (
              <p className="notice" role="status">
                {notice}
              </p>
            )}
            {error && (
              <p className="notice error form-error" role="alert">
                {error}
              </p>
            )}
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
                disabled
                autoComplete="email"
                value={user.email}
              />
            </div>
            <button type="submit" className="btn">
              Save Changes
            </button>
          </form>

          <section className="panel account-panel" aria-labelledby="account-section-title">
            <h2 className="mb-20" id="account-section-title">
              Account
            </h2>
            <dl className="account-details">
              <div>
                <dt>Account type</dt>
                <dd>{user.isAdmin ? 'Administrator' : 'Reader'}</dd>
              </div>
              <div>
                <dt>Signed in as</dt>
                <dd>{user.email}</dd>
              </div>
              <div>
                <dt>Password</dt>
                <dd>
                  <a
                    className="link"
                    href="#/forgot-password/profile"
                    onClick={(e) => handleNav(e, '#/forgot-password/profile')}
                  >
                    Reset password
                  </a>
                </dd>
              </div>
            </dl>
            <a
              className="btn btn-outline btn-full mb-20"
              href="#/dashboard"
              onClick={(e) => handleNav(e, '#/dashboard')}
            >
              View Order History
            </a>
            <a
              className="btn btn-outline btn-full"
              href="#"
              onClick={(e) => {
                e.preventDefault();
                onLogout();
              }}
            >
              Log out
            </a>
          </section>
        </div>
      </div>
    </div>
  );
};
