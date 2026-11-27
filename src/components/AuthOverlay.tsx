import React, { useEffect, useRef, useState } from 'react';
import type { OtpRecord, SessionUser, StoredUser } from '../types/book';
import { hashPassword } from '../utils/security';
import { store } from '../utils/storage';
import { useFocusTrap } from '../utils/useFocusTrap';

export const USERS_KEY = 'legacy-users';
export const OTP_KEY = 'legacy-otp';

interface AuthOverlayProps {
  mode: 'login' | 'register' | 'forgot-password';
  arg: string;
  flash: string;
  onClearFlash: () => void;
  onSetFlash: (msg: string) => void;
  onLoginSuccess: (user: SessionUser) => void;
  onNavigate: (hash: string) => void;
  ensureDefaultUsers: () => Promise<StoredUser[]>;
}

const PasswordField: React.FC<{
  label: string;
  id: string;
  name: string;
  autoComplete: string;
  minLength?: number;
  value: string;
  onChange: (val: string) => void;
}> = ({ label, id, name, autoComplete, minLength, value, onChange }) => {
  const [visible, setVisible] = useState(false);
  return (
    <div className="form-group">
      <label htmlFor={id}>{label}</label>
      <div className="password-wrap">
        <input
          id={id}
          name={name}
          type={visible ? 'text' : 'password'}
          required
          minLength={minLength}
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        <button
          type="button"
          className="password-toggle"
          aria-label={visible ? 'Hide password' : 'Show password'}
          title={visible ? 'Hide password' : 'Show password'}
          onClick={() => setVisible((v) => !v)}
        >
          <span className="material-symbols-outlined" aria-hidden="true">
            {visible ? 'visibility_off' : 'visibility'}
          </span>
        </button>
      </div>
    </div>
  );
};

export const AuthOverlay: React.FC<AuthOverlayProps> = ({
  mode,
  arg,
  flash,
  onClearFlash,
  onSetFlash,
  onLoginSuccess,
  onNavigate,
  ensureDefaultUsers,
}) => {
  const cardRef = useRef<HTMLElement>(null);
  const [error, setError] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [forgotStep, setForgotStep] = useState<'email' | 'otp' | 'reset'>('email');
  const [otpInfo, setOtpInfo] = useState<OtpRecord | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fromProfile = arg === 'profile';

  useFocusTrap(
    true,
    cardRef,
    () => {
      onClearFlash();
      onNavigate('#/');
    },
    `${mode}:${forgotStep}`
  );

  useEffect(() => {
    setError('');
    setPassword('');
    setOtpInput('');
    setForgotStep('email');
    if (mode !== 'login') {
      onClearFlash();
    }
  }, [mode, arg, onClearFlash]);

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    if (href === '#/' || href === '#/register') {
      onClearFlash();
    }
    onNavigate(href);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      const users = await ensureDefaultUsers();
      const cleanEmail = email.trim().toLowerCase();
      const hash = await hashPassword(cleanEmail, password);
      const user = users.find((u) => u.email === cleanEmail && u.passHash === hash);
      if (!user) {
        setError('Invalid email or password.');
        return;
      }
      onClearFlash();
      onLoginSuccess({ name: user.name, email: user.email, isAdmin: Boolean(user.isAdmin) });
      onNavigate('#/');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanName) {
      setError('Please enter your full name.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setSubmitting(true);
    try {
      const users = await ensureDefaultUsers();
      if (users.some((u) => u.email === cleanEmail)) {
        setError('That email is already registered.');
        return;
      }
      const passHash = await hashPassword(cleanEmail, password);
      const next = [...users, { name: cleanName, email: cleanEmail, passHash, isAdmin: false }];
      store.set(USERS_KEY, next);
      onSetFlash('Registration successful! Please log in.');
      onNavigate('#/login');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    const users = await ensureDefaultUsers();
    const cleanEmail = email.trim().toLowerCase();
    const user = users.find((u) => u.email === cleanEmail);
    if (!user) {
      setError('No account with this email exists.');
      return;
    }
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    const record: OtpRecord = {
      email: cleanEmail,
      otp,
      from: fromProfile ? 'profile' : '',
      expires: Date.now() + 10 * 60 * 1000,
    };
    store.set(OTP_KEY, record);
    setOtpInfo(record);
    setError('');
    setForgotStep('otp');
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const saved = store.get<OtpRecord | null>(OTP_KEY, null);
    if (!saved || saved.expires < Date.now() || saved.otp !== otpInput.trim()) {
      setError('That OTP is invalid or expired.');
      return;
    }
    setError('');
    setPassword('');
    setForgotStep('reset');
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const saved = store.get<OtpRecord | null>(OTP_KEY, null);
    if (!saved || saved.expires < Date.now()) {
      setError('Your OTP has expired. Start again.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    const users = store.get<StoredUser[]>(USERS_KEY, []);
    const user = users.find((u) => u.email === saved.email);
    if (!user) {
      setError('Account not found.');
      return;
    }
    user.passHash = await hashPassword(saved.email, password);
    store.set(USERS_KEY, users);
    store.remove(OTP_KEY);
    onSetFlash('Password updated. Please log in.');
    onNavigate('#/login');
  };

  return (
    <div className="container" id="page-view">
      <div className="page">
        <div
          className="auth-overlay"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) onNavigate('#/');
          }}
        >
          <section
            ref={cardRef}
            className="auth-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-title"
          >
            <a
              className="auth-close"
              href="#/"
              aria-label="Close"
              onClick={(e) => handleLink(e, '#/')}
            >
              &times;
            </a>

            {mode === 'login' && (
              <div className="form-container">
                <h2 id="auth-title" className="text-center mb-20">
                  Welcome Back
                </h2>
                {flash && <p className="notice">{flash}</p>}
                {error && (
                  <p className="notice error form-error" role="alert">
                    {error}
                  </p>
                )}
                <form onSubmit={handleLogin} onInput={() => error && setError('')}>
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
                  <PasswordField
                    label="Password"
                    id="f-password"
                    name="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={setPassword}
                  />
                  <div className="text-center mb-20">
                    <a
                      className="link"
                      href="#/forgot-password"
                      onClick={(e) => handleLink(e, '#/forgot-password')}
                    >
                      Forgot Password?
                    </a>
                  </div>
                  <button type="submit" className="btn btn-full" disabled={submitting}>
                    Login
                  </button>
                </form>
                <p className="notice small mt-20">
                  Test user: reader@legacy.com / reader123
                  <br />
                  Admin: admin@legacy.com / admin123
                </p>
                <p className="text-center mt-20">
                  Don&rsquo;t have an account?{' '}
                  <a
                    className="link"
                    href="#/register"
                    onClick={(e) => handleLink(e, '#/register')}
                  >
                    Register here
                  </a>
                </p>
              </div>
            )}

            {mode === 'register' && (
              <div className="form-container">
                <h2 id="auth-title" className="text-center mb-20">
                  Create Account
                </h2>
                {error && (
                  <p className="notice error form-error" role="alert">
                    {error}
                  </p>
                )}
                <form onSubmit={handleRegister} onInput={() => error && setError('')}>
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
                  <PasswordField
                    label="Password (at least 6 characters)"
                    id="f-password"
                    name="password"
                    autoComplete="new-password"
                    minLength={6}
                    value={password}
                    onChange={setPassword}
                  />
                  <button type="submit" className="btn btn-full" disabled={submitting}>
                    Register
                  </button>
                </form>
                <p className="text-center mt-20">
                  Already have an account?{' '}
                  <a className="link" href="#/login" onClick={(e) => handleLink(e, '#/login')}>
                    Login here
                  </a>
                </p>
              </div>
            )}

            {mode === 'forgot-password' && forgotStep === 'email' && (
              <div className="form-container">
                <h2 id="auth-title" className="text-center mb-20">
                  Reset Password
                </h2>
                <p className="mb-20 text-center">
                  Enter your email and we&rsquo;ll send a one-time password.
                </p>
                {error && (
                  <p className="notice error form-error" role="alert">
                    {error}
                  </p>
                )}
                <form onSubmit={handleForgotEmail} onInput={() => error && setError('')}>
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
                  <button type="submit" className="btn btn-full">
                    Send OTP
                  </button>
                </form>
                <p className="text-center mt-20">
                  <a
                    className="link"
                    href={fromProfile ? '#/profile' : '#/login'}
                    onClick={(e) => handleLink(e, fromProfile ? '#/profile' : '#/login')}
                  >
                    {fromProfile ? 'Back' : 'Back to Login'}
                  </a>
                </p>
              </div>
            )}

            {mode === 'forgot-password' && forgotStep === 'otp' && otpInfo && (
              <div className="form-container">
                <h2 id="auth-title" className="text-center mb-20">
                  Check your email
                </h2>
                <p className="mb-20 text-center">
                  We sent a six-digit OTP to <strong>{otpInfo.email}</strong>.
                </p>
                <p className="notice">
                  Demo mode: your OTP is <strong>{otpInfo.otp}</strong>. A production version should
                  send this through a server email provider.
                </p>
                {error && (
                  <p className="notice error form-error" role="alert">
                    {error}
                  </p>
                )}
                <form onSubmit={handleVerifyOtp} onInput={() => error && setError('')}>
                  <div className="form-group">
                    <label htmlFor="f-otp">One-time password</label>
                    <input
                      id="f-otp"
                      name="otp"
                      type="text"
                      required
                      inputMode="numeric"
                      maxLength={6}
                      autoComplete="one-time-code"
                      value={otpInput}
                      onChange={(e) => setOtpInput(e.target.value)}
                    />
                  </div>
                  <button type="submit" className="btn btn-full">
                    Verify OTP
                  </button>
                </form>
                <p className="text-center mt-20">
                  <a
                    className="link"
                    href={`#/forgot-password${fromProfile ? '/profile' : ''}`}
                    onClick={(e) => {
                      e.preventDefault();
                      setError('');
                      setOtpInput('');
                      setForgotStep('email');
                    }}
                  >
                    Send another OTP
                  </a>
                </p>
              </div>
            )}

            {mode === 'forgot-password' && forgotStep === 'reset' && (
              <div className="form-container">
                <h2 id="auth-title" className="text-center mb-20">
                  Choose a new password
                </h2>
                {error && (
                  <p className="notice error form-error" role="alert">
                    {error}
                  </p>
                )}
                <form onSubmit={handleResetPassword} onInput={() => error && setError('')}>
                  <PasswordField
                    label="New password (at least 6 characters)"
                    id="f-password"
                    name="password"
                    autoComplete="new-password"
                    minLength={6}
                    value={password}
                    onChange={setPassword}
                  />
                  <button type="submit" className="btn btn-full">
                    Update Password
                  </button>
                </form>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
