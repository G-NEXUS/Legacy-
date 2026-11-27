import React, { useEffect, useRef, useState } from 'react';
import { TOPICS } from '../data/catalog';
import type { SessionUser } from '../types/book';
import { useFocusTrap } from '../utils/useFocusTrap';

interface NavbarProps {
  user: SessionUser | null;
  cartCount: number;
  onNavigate: (hash: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ user, cartCount, onNavigate }) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerCatOpen, setDrawerCatOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const dropdownBtnRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);

  useFocusTrap(drawerOpen, drawerRef, () => setDrawerOpen(false));

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [drawerOpen]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && dropdownOpen) {
        setDropdownOpen(false);
        dropdownBtnRef.current?.focus();
      }
    };
    document.addEventListener('click', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('click', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [dropdownOpen]);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string, closeMenus = true) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    if (closeMenus) {
      setDropdownOpen(false);
      setDrawerOpen(false);
    }
    onNavigate(href);
  };

  const authLinks: [string, string][] = user
    ? [['#/profile', 'Profile'], ...(user.isAdmin ? [['#/admin', 'Admin'] as [string, string]] : [])]
    : [
        ['#/login', 'Login'],
        ['#/register', 'Register'],
      ];

  return (
    <>
      <nav className="nav" id="nav" aria-label="Primary navigation">
        <div className="container">
          <div className="nav-left">
            <a
              href="#/"
              className="logo"
              aria-label="Legacy home"
              onClick={(e) => handleLinkClick(e, '#/')}
            >
              <svg className="logo-mark" viewBox="0 0 32 32" aria-hidden="true">
                <path d="M5 4h9a3 3 0 0 1 3 3v21a3 3 0 0 0-3-3H5z" fill="#2563eb" />
                <path d="M27 4h-9a3 3 0 0 0-3 3v21a3 3 0 0 1 3-3h9z" fill="#2563eb" fillOpacity="0.55" />
              </svg>
              <span>Legacy</span>
            </a>
          </div>
          <div className="nav-right">
            <div className="nav-links">
              <a href="#/" onClick={(e) => handleLinkClick(e, '#/')}>
                Books
              </a>
              <div className={`dropdown${dropdownOpen ? ' open' : ''}`} ref={dropdownRef}>
                <button
                  ref={dropdownBtnRef}
                  className="nav-category-toggle"
                  type="button"
                  aria-haspopup="true"
                  aria-expanded={dropdownOpen}
                  onClick={() => setDropdownOpen((v) => !v)}
                >
                  <span className="material-symbols-outlined" aria-hidden="true">
                    category
                  </span>{' '}
                  Categories
                </button>
                <div className="dropdown-menu">
                  {TOPICS.map((t) => {
                    const href = `#/category/${encodeURIComponent(t.name)}`;
                    return (
                      <a key={t.name} href={href} onClick={(e) => handleLinkClick(e, href)}>
                        {t.name}
                      </a>
                    );
                  })}
                </div>
              </div>
              <span className="auth-links" id="auth-links">
                {authLinks.map(([href, label]) => (
                  <a key={href} href={href} onClick={(e) => handleLinkClick(e, href)}>
                    {label}
                  </a>
                ))}
              </span>
            </div>
            <a
              href="#/cart"
              className="cart-pill"
              aria-label={`Shopping cart, ${cartCount} item${cartCount === 1 ? '' : 's'}`}
              onClick={(e) => handleLinkClick(e, '#/cart')}
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                shopping_cart
              </span>{' '}
              <span id="cart-count" aria-live="polite">
                {cartCount}
              </span>
            </a>
            <button
              className={`toggle${drawerOpen ? ' active' : ''}`}
              type="button"
              aria-label={drawerOpen ? 'Close menu' : 'Open menu'}
              aria-controls="drawer"
              aria-expanded={drawerOpen}
              onClick={() => setDrawerOpen((v) => !v)}
            >
              <span className="material-symbols-outlined menu-icon" aria-hidden="true">
                menu
              </span>
            </button>
          </div>
        </div>
      </nav>

      <div
        className={`scrim${drawerOpen ? ' open' : ''}`}
        id="scrim"
        onClick={() => setDrawerOpen(false)}
      />
      <aside
        ref={drawerRef}
        className={`drawer${drawerOpen ? ' open' : ''}`}
        id="drawer"
        aria-hidden={!drawerOpen}
      >
        <p className="drawer-title">Account</p>
        <ul id="drawer-auth">
          {authLinks.map(([href, label]) => (
            <li key={href}>
              <a href={href} onClick={(e) => handleLinkClick(e, href)}>
                {label}
              </a>
            </li>
          ))}
          <li>
            <a href="#/cart" onClick={(e) => handleLinkClick(e, '#/cart')}>
              Cart
            </a>
          </li>
        </ul>
        <p className="drawer-title">Shop</p>
        <ul>
          <li>
            <a href="#/" onClick={(e) => handleLinkClick(e, '#/')}>
              <span className="material-symbols-outlined" aria-hidden="true">
                menu_book
              </span>{' '}
              Books
            </a>
          </li>
        </ul>
        <p className="drawer-title">Categories</p>
        <button
          className="drawer-category-toggle"
          type="button"
          aria-expanded={drawerCatOpen}
          aria-controls="drawer-category-list"
          onClick={() => setDrawerCatOpen((v) => !v)}
        >
          <span className="material-symbols-outlined" aria-hidden="true">
            category
          </span>{' '}
          Browse categories
          <span className="material-symbols-outlined" aria-hidden="true">
            {drawerCatOpen ? 'expand_less' : 'expand_more'}
          </span>
        </button>
        <ul className={`drawer-category-list${drawerCatOpen ? ' open' : ''}`} id="drawer-category-list">
          {TOPICS.map((t) => {
            const href = `#/category/${encodeURIComponent(t.name)}`;
            return (
              <li key={t.name}>
                <a href={href} onClick={(e) => handleLinkClick(e, href)}>
                  {t.name}
                </a>
              </li>
            );
          })}
        </ul>
        <p className="drawer-title">Contact</p>
        <div className="drawer-contact" aria-label="Contact Legacy">
          <a href="https://www.facebook.com/" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
            <span className="material-symbols-outlined" aria-hidden="true">
              public
            </span>
          </a>
          <a href="https://wa.me/" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
            <span className="material-symbols-outlined" aria-hidden="true">
              chat
            </span>
          </a>
          <a href="mailto:hello@legacy.example" aria-label="Email Legacy">
            <span className="material-symbols-outlined" aria-hidden="true">
              mail
            </span>
          </a>
        </div>
      </aside>
    </>
  );
};
