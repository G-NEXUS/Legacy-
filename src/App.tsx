import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DashboardView, ProfileView } from './components/AccountViews';
import { AdminView } from './components/AdminView';
import { AuthOverlay, USERS_KEY } from './components/AuthOverlay';
import { BookDetailView } from './components/BookDetailView';
import { CartView, CheckoutView, OrderSuccessView } from './components/CartCheckoutViews';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { AboutView, ContactView, FaqView, LegalView } from './components/InfoViews';
import { Navbar } from './components/Navbar';
import { LIB_KEY, normalizeStoredLibrary, seedLibrary } from './data/catalog';
import type { Book, CartEntry, CartItem, Order, SessionUser, StoredUser } from './types/book';
import { hashPassword } from './utils/security';
import { store } from './utils/storage';

const CART_KEY = 'legacy-cart';
const ORDER_KEY = 'legacy-orders';
const SESSION_KEY = 'legacy-session';
const DEFAULT_DESCRIPTION =
  'Discover books, school supplies, stationery, and office essentials on every topic you care about at Legacy.';

function parseHash(rawHash: string): { name: string; arg: string } {
  const raw = rawHash.replace(/^#\/?/, '');
  const slash = raw.indexOf('/');
  const name = slash < 0 ? raw : raw.slice(0, slash);
  let arg = '';
  try {
    arg = decodeURIComponent(slash < 0 ? '' : raw.slice(slash + 1));
  } catch {
    arg = '';
  }
  return { name, arg };
}

function loadInitialLibrary(): Book[] {
  const saved = store.get<Book[] | null>(LIB_KEY, null);
  if (Array.isArray(saved) && saved.length > 0) {
    return normalizeStoredLibrary(saved);
  }
  return seedLibrary();
}

export default function App() {
  const [currentHash, setCurrentHash] = useState<string>(() => window.location.hash || '#/');
  const backStackRef = useRef<string[]>([]);

  const [library, setLibrary] = useState<Book[]>(loadInitialLibrary);
  const [cart, setCart] = useState<CartEntry[]>(() => store.get<CartEntry[]>(CART_KEY, []));
  const [orders, setOrders] = useState<Order[]>(() => store.get<Order[]>(ORDER_KEY, []));
  const [user, setUser] = useState<SessionUser | null>(() =>
    store.get<SessionUser | null>(SESSION_KEY, null)
  );
  const [flash, setFlash] = useState('');

  const ensureDefaultUsers = useCallback(async (): Promise<StoredUser[]> => {
    const users = store.get<StoredUser[]>(USERS_KEY, []);
    let changed = false;
    if (!users.some((u) => u.isAdmin)) {
      users.push({
        name: 'Admin',
        email: 'admin@legacy.com',
        passHash: await hashPassword('admin@legacy.com', 'admin123'),
        isAdmin: true,
      });
      changed = true;
    }
    if (!users.some((u) => u.email === 'reader@legacy.com')) {
      users.push({
        name: 'Test Reader',
        email: 'reader@legacy.com',
        passHash: await hashPassword('reader@legacy.com', 'reader123'),
        isAdmin: false,
      });
      changed = true;
    }
    if (changed) {
      store.set(USERS_KEY, users);
    }
    return users;
  }, []);

  useEffect(() => {
    void ensureDefaultUsers();
  }, [ensureDefaultUsers]);

  // Cross-tab state sync
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === CART_KEY) setCart(store.get<CartEntry[]>(CART_KEY, []));
      if (e.key === LIB_KEY) setLibrary(loadInitialLibrary());
      if (e.key === ORDER_KEY) setOrders(store.get<Order[]>(ORDER_KEY, []));
      if (e.key === SESSION_KEY) setUser(store.get<SessionUser | null>(SESSION_KEY, null));
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const syncHashUrl = useCallback((hash: string, replace = false) => {
    setCurrentHash(hash);
    try {
      if (window.location.hash !== hash) {
        if (replace && window.history?.replaceState) {
          window.history.replaceState(null, '', hash);
        } else {
          window.location.hash = hash;
        }
      }
    } catch {
      // Some sandboxed previews disallow location/history updates
    }
  }, []);

  const navigate = useCallback(
    (hash: string) => {
      if (hash !== currentHash) {
        backStackRef.current.push(currentHash);
        syncHashUrl(hash, false);
      }
      if (hash === '#/categories') {
        const el = document.getElementById('categories');
        if (el) el.scrollIntoView();
      } else {
        window.scrollTo(0, 0);
      }
    },
    [currentHash, syncHashUrl]
  );

  const handleSearchLive = useCallback(
    (rawQuery: string) => {
      const q = rawQuery.trim();
      const next = q ? `#/search/${encodeURIComponent(q)}` : '#/';
      syncHashUrl(next, true);
    },
    [syncHashUrl]
  );

  const goBack = useCallback(() => {
    const prev = backStackRef.current.pop();
    if (prev) {
      syncHashUrl(prev, false);
      window.scrollTo(0, 0);
    } else {
      navigate('#/');
    }
  }, [navigate, syncHashUrl]);

  useEffect(() => {
    const onHashChange = () => {
      const h = window.location.hash || '#/';
      setCurrentHash(h);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const { name, arg } = useMemo(() => parseHash(currentHash), [currentHash]);

  // Cart helpers
  const cartItems = useMemo<CartItem[]>(() => {
    return cart
      .map((entry) => ({
        qty: Math.max(1, Math.min(10, Number(entry.qty) || 1)),
        book: library.find((b) => b.id === entry.id),
      }))
      .filter((item): item is CartItem => Boolean(item.book));
  }, [cart, library]);

  const cartCount = useMemo(
    () => cartItems.reduce((total, item) => total + item.qty, 0),
    [cartItems]
  );

  const updateCart = useCallback((next: CartEntry[]) => {
    setCart(next);
    store.set(CART_KEY, next);
  }, []);

  const handleAddToCart = useCallback(
    (book: Book, qty = 1) => {
      const next = cart.map((item) => ({ ...item }));
      const existing = next.find((item) => item.id === book.id);
      if (existing) {
        existing.qty = Math.min(10, (existing.qty || 1) + qty);
      } else {
        next.push({ id: book.id, qty: Math.max(1, Math.min(10, qty)) });
      }
      updateCart(next);
    },
    [cart, updateCart]
  );

  const handleChangeQty = useCallback(
    (id: string, delta: number) => {
      const next = cart.map((item) =>
        item.id === id
          ? { ...item, qty: Math.max(1, Math.min(10, (item.qty || 1) + delta)) }
          : item
      );
      updateCart(next);
    },
    [cart, updateCart]
  );

  const handleRemoveCartItem = useCallback(
    (id: string) => {
      updateCart(cart.filter((item) => item.id !== id));
    },
    [cart, updateCart]
  );

  const handlePlaceOrder = useCallback(
    (order: Order) => {
      const nextOrders = [...orders, order];
      setOrders(nextOrders);
      store.set(ORDER_KEY, nextOrders);
      setCart([]);
      store.remove(CART_KEY);
      navigate(`#/order-success/${order.id}`);
    },
    [orders, navigate]
  );

  const handleLoginSuccess = useCallback((loggedIn: SessionUser) => {
    setUser(loggedIn);
    store.set(SESSION_KEY, loggedIn);
  }, []);

  const handleLogout = useCallback(() => {
    setUser(null);
    store.remove(SESSION_KEY);
    navigate('#/');
  }, [navigate]);

  const handleUpdateProfileName = useCallback(
    (newName: string) => {
      if (!user) return;
      const users = store.get<StoredUser[]>(USERS_KEY, []);
      const me = users.find((u) => u.email === user.email);
      if (me) me.name = newName;
      store.set(USERS_KEY, users);
      const updatedSession = { ...user, name: newName };
      setUser(updatedSession);
      store.set(SESSION_KEY, updatedSession);
    },
    [user]
  );

  const handleSaveBook = useCallback(
    (book: Book, isEdit: boolean): { ok: boolean; error?: string } => {
      const next = isEdit
        ? library.map((b) => (b.id === book.id ? book : b))
        : [...library, book];
      const res = store.set(LIB_KEY, next);
      if (!res.ok) {
        return {
          ok: false,
          error: res.quotaExceeded
            ? 'Browser storage is full. Use a smaller image or an image URL instead.'
            : 'Could not save changes to browser storage.',
        };
      }
      setLibrary(next);
      return { ok: true };
    },
    [library]
  );

  const handleDeleteBook = useCallback(
    (id: string) => {
      const next = library.filter((b) => b.id !== id);
      setLibrary(next);
      store.set(LIB_KEY, next);
    },
    [library]
  );

  // Route guards via effect to keep render pure
  useEffect(() => {
    if ((name === 'dashboard' || name === 'profile') && !user) {
      syncHashUrl('#/login', true);
    } else if (name === 'admin' && (!user || !user.isAdmin)) {
      syncHashUrl('#/login', true);
    } else if (name === 'checkout' && cartItems.length === 0) {
      syncHashUrl('#/', true);
    }
  }, [name, user, cartItems.length, syncHashUrl]);

  useEffect(() => {
    if (name === 'categories') {
      document.getElementById('categories')?.scrollIntoView();
    }
  }, [name]);

  // Dynamic document title & meta description per route
  useEffect(() => {
    let title = 'Legacy | Books';
    let desc = DEFAULT_DESCRIPTION;

    if (name === 'book' && arg) {
      const book = library.find((b) => b.id === arg);
      if (book) {
        title = `${book.title} | Legacy`;
        desc = book.description || `${book.title} by ${book.authors.join(', ')} at Legacy.`;
      }
    } else if (name === 'cart') title = 'Cart | Legacy';
    else if (name === 'checkout') title = 'Checkout | Legacy';
    else if (name === 'order-success') title = 'Order confirmed | Legacy';
    else if (name === 'login') title = 'Login | Legacy';
    else if (name === 'register') title = 'Register | Legacy';
    else if (name === 'forgot-password') title = 'Forgot password | Legacy';
    else if (name === 'dashboard') title = 'Home | Legacy';
    else if (name === 'profile') title = 'Profile | Legacy';
    else if (name === 'admin') title = 'Admin | Legacy';
    else if (name === 'about') title = 'About us | Legacy';
    else if (name === 'contact') title = 'Contact us | Legacy';
    else if (name === 'faq') title = 'FAQ | Legacy';
    else if (name === 'legal') title = 'Legal | Legacy';

    document.title = title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', desc);
  }, [name, arg, library]);

  const existingOrderIds = useMemo(() => new Set(orders.map((o) => o.id)), [orders]);

  const isAuthOverlay = name === 'login' || name === 'register' || name === 'forgot-password';
  const homeMode: 'all' | 'category' | 'search' =
    name === 'category' && arg ? 'category' : name === 'search' && arg ? 'search' : 'all';

  const clearFlash = useCallback(() => setFlash(''), []);

  return (
    <>
      <Navbar user={user} cartCount={cartCount} onNavigate={navigate} />

      <main>
        {name === 'book' && arg ? (
          <BookDetailView
            bookId={arg}
            library={library}
            onBack={goBack}
            onNavigate={navigate}
            onAddToCart={handleAddToCart}
          />
        ) : name === 'cart' ? (
          <CartView
            items={cartItems}
            onChangeQty={handleChangeQty}
            onRemove={handleRemoveCartItem}
            onNavigate={navigate}
          />
        ) : name === 'checkout' && cartItems.length > 0 ? (
          <CheckoutView
            items={cartItems}
            user={user}
            existingOrderIds={existingOrderIds}
            onPlaceOrder={handlePlaceOrder}
            onNavigate={navigate}
          />
        ) : name === 'order-success' ? (
          <OrderSuccessView orderId={arg} user={user} onNavigate={navigate} />
        ) : name === 'dashboard' && user ? (
          <DashboardView user={user} orders={orders} onNavigate={navigate} />
        ) : name === 'profile' && user ? (
          <ProfileView
            user={user}
            onUpdateName={handleUpdateProfileName}
            onLogout={handleLogout}
            onNavigate={navigate}
          />
        ) : name === 'admin' && user?.isAdmin ? (
          <AdminView
            library={library}
            orders={orders}
            onSaveBook={handleSaveBook}
            onDeleteBook={handleDeleteBook}
          />
        ) : name === 'about' ? (
          <AboutView />
        ) : name === 'contact' ? (
          <ContactView />
        ) : name === 'faq' ? (
          <FaqView />
        ) : name === 'legal' ? (
          <LegalView section={arg} />
        ) : (
          <>
            <HomeView
              library={library}
              mode={isAuthOverlay ? 'all' : homeMode}
              arg={isAuthOverlay ? '' : arg}
              onNavigate={navigate}
              onSearchLive={handleSearchLive}
            />
            {isAuthOverlay && (
              <AuthOverlay
                mode={name}
                arg={arg}
                flash={flash}
                onClearFlash={clearFlash}
                onSetFlash={setFlash}
                onLoginSuccess={handleLoginSuccess}
                onNavigate={navigate}
                ensureDefaultUsers={ensureDefaultUsers}
              />
            )}
          </>
        )}
      </main>

      <Footer onNavigate={navigate} />
    </>
  );
}
