import React, { memo, useState } from 'react';
import { failedCoverUrls } from '../data/catalog';
import type { Book } from '../types/book';

interface BookCardProps {
  book: Book;
  onNavigate: (hash: string) => void;
}

export const BookCard: React.FC<BookCardProps> = memo(({ book, onNavigate }) => {
  const [imgFailed, setImgFailed] = useState(
    () => !book.cover || failedCoverUrls.has(book.cover)
  );

  const href = `#/book/${encodeURIComponent(book.id)}`;
  const author = book.authors[0] || '';
  const showImage = Boolean(book.cover) && !imgFailed;

  const markFailed = () => {
    if (book.cover) failedCoverUrls.add(book.cover);
    setImgFailed(true);
  };

  return (
    <a
      href={href}
      className="card"
      title={book.title}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        onNavigate(href);
      }}
    >
      <div className={`cover${showImage ? '' : ' no-img'}`}>
        {showImage && (
          <img
            src={book.cover}
            alt={`Cover of ${book.title}`}
            loading="lazy"
            decoding="async"
            onError={markFailed}
            onLoad={(e) => {
              if (e.currentTarget.naturalWidth <= 1) markFailed();
            }}
          />
        )}
        <span className="cover-title">{book.title}</span>
        <span className="cover-author">{author}</span>
      </div>
      <p className="card-title">{book.title}</p>
      <div className="card-meta">
        <span>{author}</span>
        <strong className="card-price">{book.price}</strong>
      </div>
    </a>
  );
});

BookCard.displayName = 'BookCard';
