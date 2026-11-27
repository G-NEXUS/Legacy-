import React, { useEffect, useMemo, useRef, useState } from 'react';
import { queryLibrary, TOPICS } from '../data/catalog';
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

interface HomeViewProps {
  library: Book[];
  mode: 'all' | 'category' | 'search';
  arg: string;
  onNavigate: (hash: string) => void;
  onSearchLive: (query: string) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  library,
  mode,
  arg,
  onNavigate,
  onSearchLive,
}) => {
  const [searchValue, setSearchValue] = useState(mode === 'search' ? arg : '');
  const inputRef = useRef<HTMLInputElement>(null);

  // Sync input only when navigating externally (e.g., clicking Back, author link, or category),
  // never overwriting active user input or trailing spaces while typing.
  useEffect(() => {
    if (document.activeElement !== inputRef.current) {
      setSearchValue(mode === 'search' ? arg : '');
    }
  }, [mode, arg]);

  const activeTopic = useMemo(
    () => (mode === 'category' ? TOPICS.find((t) => t.name === arg) ?? null : null),
    [mode, arg]
  );

  const searchResults = useMemo(() => {
    if (mode !== 'search') return [];
    return queryLibrary(library, arg, 30);
  }, [library, mode, arg]);

  const categoryResults = useMemo(() => {
    if (!activeTopic) return [];
    return queryLibrary(library, activeTopic.name, 30);
  }, [library, activeTopic]);

  const topicRows = useMemo(
    () =>
      TOPICS.map((t) => ({
        topic: t,
        books: queryLibrary(library, t.q, 12),
      })),
    [library]
  );

  const headingText =
    mode === 'search'
      ? `Results for \u201C${arg}\u201D`
      : activeTopic
        ? activeTopic.name
        : 'Our Books';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchValue.trim();
    onNavigate(q ? `#/search/${encodeURIComponent(q)}` : '#/');
  };

  return (
    <>
      <header className="hero" id="hero">
        <div className="container">
          <h1>Legacy</h1>
          <p>Discover books on every topic you care about.</p>
          <form className="hero-search" id="hero-search" role="search" onSubmit={handleSubmit}>
            <div className="search-field">
              <input
                ref={inputRef}
                type="search"
                id="search"
                name="q"
                placeholder="Search books / authors"
                aria-label="Search books"
                autoComplete="off"
                value={searchValue}
                onChange={(e) => {
                  const val = e.target.value;
                  setSearchValue(val);
                  onSearchLive(val);
                }}
              />
              <button className="search-icon" type="submit" aria-label="Search">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2.2" />
                  <path d="M16.5 16.5L21 21" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                </svg>
              </button>
            </div>
            <button className="btn search-btn" type="submit">
              Search
            </button>
          </form>
        </div>
      </header>

      <div className="container" id="home-view">
        <div className="section-head" id="categories">
          <h2 className="section-title" id="section-title">
            {headingText}
          </h2>
          <select
            id="category-filter"
            aria-label="Filter by category"
            value={activeTopic ? activeTopic.name : 'all'}
            onChange={(e) => {
              const val = e.target.value;
              onNavigate(val === 'all' ? '#/' : `#/category/${encodeURIComponent(val)}`);
            }}
          >
            <option value="all">All Categories</option>
            {TOPICS.map((t) => (
              <option key={t.name} value={t.name}>
                {t.name}
              </option>
            ))}
          </select>
        </div>

        <div id="rows">
          {mode === 'search' ? (
            <section className="row">
              <div className="scroller grid" aria-live="polite">
                {searchResults.length > 0 ? (
                  searchResults.map((b) => <BookCard key={b.id} book={b} onNavigate={onNavigate} />)
                ) : (
                  <p className="state">No books found.</p>
                )}
              </div>
            </section>
          ) : activeTopic ? (
            <section className="row">
              <div className="scroller grid">
                {categoryResults.length > 0 ? (
                  categoryResults.map((b) => <BookCard key={b.id} book={b} onNavigate={onNavigate} />)
                ) : (
                  <p className="state">No books found.</p>
                )}
              </div>
            </section>
          ) : (
            topicRows.map(({ topic, books }) => {
              const catHref = `#/category/${encodeURIComponent(topic.name)}`;
              return (
                <section className="row" key={topic.name} data-q={topic.q}>
                  <div className="row-head">
                    <h2>{topic.name}</h2>
                    <a
                      href={catHref}
                      onClick={(e) => {
                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                        e.preventDefault();
                        onNavigate(catHref);
                      }}
                    >
                      All {CHEVRON}
                    </a>
                  </div>
                  <div className="scroller">
                    {books.length > 0 ? (
                      books.map((b) => <BookCard key={b.id} book={b} onNavigate={onNavigate} />)
                    ) : (
                      <p className="state">No books found.</p>
                    )}
                  </div>
                </section>
              );
            })
          )}
        </div>
      </div>
    </>
  );
};
