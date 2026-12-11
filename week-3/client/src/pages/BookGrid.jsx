import { useEffect, useMemo, useState } from 'react';
import BookCard from '../components/BookCard.jsx';
import { toList } from '../utils/books.js';

const API_URL = import.meta.env.VITE_API_URL;

function SkeletonCard() {
  return (
    <div className="book-card skeleton" aria-hidden="true">
      <div className="cover" />
      <div className="book-card-body">
        <div className="sk-line" />
        <div className="sk-line short" />
      </div>
    </div>
  );
}

export default function BookGrid({ genreId, search, sort, onReset }) {
  const [books, setBooks] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | error | ready
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();
    if (genreId) params.set('genreId', genreId);
    if (search) params.set('search', search);
    const query = params.toString();

    setStatus('loading');
    fetch(`${API_URL}/books${query ? `?${query}` : ''}`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        setBooks(toList(data));
        setStatus('ready');
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setStatus('error');
      });

    // Cancel stale requests when filters change quickly.
    return () => controller.abort();
  }, [genreId, search, attempt]);

  const sorted = useMemo(() => {
    if (!sort) return books;
    return [...books].sort((a, b) => String(a[sort] ?? '').localeCompare(String(b[sort] ?? '')));
  }, [books, sort]);

  if (status === 'loading') {
    return (
      <div className="book-grid" aria-busy="true" aria-label="Loading books">
        {Array.from({ length: 8 }, (_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="state-box" role="alert">
        <h2>Couldn’t load the catalog</h2>
        <p>The server didn’t respond. Check your connection, then try again.</p>
        <button type="button" className="btn" onClick={() => setAttempt((n) => n + 1)}>
          Try again
        </button>
      </div>
    );
  }

  if (sorted.length === 0) {
    const filtered = Boolean(genreId || search);
    return (
      <div className="state-box">
        <h2>{filtered ? 'No books match' : 'The catalog is empty'}</h2>
        <p>
          {filtered
            ? 'Try a different title, author, or genre.'
            : 'No books have been added yet. Check back soon.'}
        </p>
        {filtered && (
          <button type="button" className="btn" onClick={onReset}>
            Clear filters
          </button>
        )}
      </div>
    );
  }

  return (
    <>
      <p className="result-count" aria-live="polite">
        {sorted.length} {sorted.length === 1 ? 'book' : 'books'}
      </p>
      <div className="book-grid">
        {sorted.map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </div>
    </>
  );
}
