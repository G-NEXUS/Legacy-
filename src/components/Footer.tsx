import React from 'react';

interface FooterProps {
  onNavigate: (hash: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(href);
  };

  return (
    <>
      <footer>
        <div className="container">
          <div className="footer-content">
            <div className="footer-section">
              <h3>Legacy</h3>
              <p>Books on every topic, all in one place.</p>
            </div>
            <div className="footer-section">
              <h3>Quick Links</h3>
              <ul>
                <li>
                  <a href="#/" onClick={(e) => handleLink(e, '#/')}>
                    Home
                  </a>
                </li>
                <li>
                  <a href="#/about" onClick={(e) => handleLink(e, '#/about')}>
                    About Us
                  </a>
                </li>
                <li>
                  <a href="#/contact" onClick={(e) => handleLink(e, '#/contact')}>
                    Contact
                  </a>
                </li>
                <li>
                  <a href="#/faq" onClick={(e) => handleLink(e, '#/faq')}>
                    FAQ
                  </a>
                </li>
              </ul>
            </div>
            <div className="footer-section">
              <h3>Legal</h3>
              <ul>
                <li>
                  <a href="#/legal/privacy" onClick={(e) => handleLink(e, '#/legal/privacy')}>
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a href="#/legal/terms" onClick={(e) => handleLink(e, '#/legal/terms')}>
                    Terms of Service
                  </a>
                </li>
                <li>
                  <a href="#/legal/returns" onClick={(e) => handleLink(e, '#/legal/returns')}>
                    Returns Policy
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="footer-bottom">
            <p>&copy; 2026 Legacy. All rights reserved.</p>
          </div>
        </div>
      </footer>

      <a
        href="#/contact"
        className="fab"
        aria-label="Help and support"
        onClick={(e) => handleLink(e, '#/contact')}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M4 5h16v11H9l-5 4z"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="9" cy="10.5" r="1.1" fill="currentColor" />
          <circle cx="12" cy="10.5" r="1.1" fill="currentColor" />
          <circle cx="15" cy="10.5" r="1.1" fill="currentColor" />
        </svg>
      </a>
    </>
  );
};
