import React, { useEffect, useMemo, useState } from 'react';
import { failedCoverUrls, formatMoney } from '../data/catalog';
import type { Book } from '../types/book';
import { BookCard } from './BookCard';

const CHEVRON = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="M9 5l7 7-7 7"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

interface BookDetailViewProps {
  bookId: string;
  library: Book[];
  onBack: () => void;
  onNavigate: (hash: string) => void;
  onAddToCart: (book: Book, qty: number) => void;
}

export const BookDetailView: React.FC<BookDetailViewProps> = ({
  bookId,
  library,
  onBack,
  onNavigate,
  onAddToCart,
}) => {
  const book = useMemo(() => library.find((x) => x.id === bookId) ?? null, [library, bookId]);
  const coverSrc = book ? book.bigCover || book.cover : '';

  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [imgFailed, setImgFailed] = useState(() => !coverSrc || failedCoverUrls.has(coverSrc));

  useEffect(() => {
    setQty(1);
    setAdded(false);
    setImgFailed(!coverSrc || failedCoverUrls.has(coverSrc));
  }, [bookId, coverSrc]);

  useEffect(() => {
    if (!added) return;
    const t = window.setTimeout(() => setAdded(false), 1600);
    return () => window.clearTimeout(t);
  }, [added]);

  const related = useMemo(() => {
    if (!book) return [];
    return library.filter((x) => x.topic === book.topic && x.id !== book.id).slice(0, 8);
  }, [library, book]);

  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(href);
  };

  if (!book) {
    return (
      <div className="container" id="book-view">
        <a
          href="#/"
          className="back"
          id="back"
          onClick={(e) => {
            e.preventDefault();
            onBack();
          }}
        >
          {CHEVRON}
          Back to books
        </a>
        <div id="book">
          <div className="state">
            Could not find this book.{' '}
            <a className="btn btn-small btn-outline" href="#/" onClick={(e) => handleNav(e, '#/')}>
              Home
            </a>
          </div>
        </div>
      </div>
    );
  }

  const facts: [string, string][] = [
    ['Author', book.authors.join(', ')],
    ['First published', book.year],
    ['Topic', book.topic],
    ['Language', book.language ? book.language.toUpperCase() : ''],
    ['ISBN', book.isbn],
  ].filter((f): f is [string, string] => Boolean(f[1]));

  const showImage = Boolean(coverSrc) && !imgFailed;
  const markFailed = () => {
    if (coverSrc) failedCoverUrls.add(coverSrc);
    setImgFailed(true);
  };

  return (
    <div className="container" id="book-view">
      <a
        href="#/"
        className="back"
        id="back"
        onClick={(e) => {
          e.preventDefault();
          onBack();
        }}
      >
        {CHEVRON}
        Back to books
      </a>

      <div id="book">
        <article className="detail">
          <div className="detail-cover">
            {showImage ? (
              <img
                src={coverSrc}
                alt={`Cover of ${book.title}`}
                decoding="async"
                onError={markFailed}
                onLoad={(e) => {
                  if (e.currentTarget.naturalWidth <= 1) markFailed();
                }}
              />
            ) : (
              <span className="ph">{book.title}</span>
            )}
          </div>
          <div className="detail-info">
            <h1>{book.title}</h1>
            {book.authors.length > 0 && (
              <p className="by">
                by{' '}
                {book.authors.map((a, idx) => {
                  const href = `#/search/${encodeURIComponent(a)}`;
                  return (
                    <React.Fragment key={a}>
                      {idx > 0 && ', '}
                      <a className="author-link" href={href} onClick={(e) => handleNav(e, href)}>
                        {a}
                      </a>
                    </React.Fragment>
                  );
                })}
              </p>
            )}
            <div className="chips">
              <a
                className="chip"
                href={`#/category/${encodeURIComponent(book.topic)}`}
                onClick={(e) => handleNav(e, `#/category/${encodeURIComponent(book.topic)}`)}
              >
                {book.topic}
              </a>
              {book.year && <span className="chip chip-plain">{book.year}</span>}
            </div>
            <div className="price-row">
              <p className="price">{book.price}</p>
              <span className="stock">In stock</span>
            </div>
            <div className="buy">
              <div className="qty" role="group" aria-label="Quantity">
                <button
                  type="button"
                  id="dec"
                  aria-label="Decrease quantity"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                >
                  &minus;
                </button>
                <span id="qty" aria-live="polite">
                  {qty}
                </span>
                <button
                  type="button"
                  id="inc"
                  aria-label="Increase quantity"
                  onClick={() => setQty((q) => Math.min(10, q + 1))}
                >
                  +
                </button>
              </div>
              <button
                className="btn"
                type="button"
                id="add"
                onClick={() => {
                  onAddToCart(book, qty);
                  setAdded(true);
                }}
              >
                {added ? 'Added \u2713' : 'Add to Cart'}
              </button>
            </div>
            <p className="total">
              Total: <strong id="total">{formatMoney(book.priceValue * qty)}</strong>
            </p>
            <section className="about">
              <h2>About this book</h2>
              <p>{book.description || 'No description is available for this book.'}</p>
            </section>
            <dl className="facts">
              {facts.map(([label, val]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{val}</dd>
                </div>
              ))}
            </dl>
          </div>
        </article>

        {related.length > 0 && (
          <section className="row related">
            <div className="row-head">
              <h2>More in {book.topic}</h2>
              <a
                href={`#/category/${encodeURIComponent(book.topic)}`}
                onClick={(e) => handleNav(e, `#/category/${encodeURIComponent(book.topic)}`)}
              >
                All {CHEVRON}
              </a>
            </div>
            <div className="scroller">
              {related.map((b) => (
                <BookCard key={b.id} book={b} onNavigate={onNavigate} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
