import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { coverColor, genreLabel } from '../utils/books.js';

const API_URL = import.meta.env.VITE_API_URL;

export default function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [status, setStatus] = useState('loading'); // loading | notfound | error | ready
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');

    fetch(`${API_URL}/books/${id}`, { signal: controller.signal })
      .then((res) => {
        if (res.status === 404) {
          setStatus('notfound');
          return null;
        }
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (data) {
          setBook(data);
          setStatus('ready');
        }
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setStatus('error');
      });

    return () => controller.abort();
  }, [id, attempt]);

  const back = (
    <Link to="/" className="back-link">
      ← All books
    </Link>
  );

  if (status === 'loading') {
    return (
      <>
        {back}
        <div className="detail skeleton" aria-busy="true" aria-label="Loading book">
          <div className="cover" />
          <div className="detail-body">
            <div className="sk-line" />
            <div className="sk-line short" />
            <div className="sk-line" />
            <div className="sk-line" />
          </div>
        </div>
      </>
    );
  }

  if (status === 'notfound') {
    return (
      <>
        {back}
        <div className="state-box">
          <h2>Book not found</h2>
          <p>This book may have been removed from the catalog.</p>
        </div>
      </>
    );
  }

  if (status === 'error') {
    return (
      <>
        {back}
        <div className="state-box" role="alert">
          <h2>Couldn’t load this book</h2>
          <p>The server didn’t respond. Try again in a moment.</p>
          <button type="button" className="btn" onClick={() => setAttempt((n) => n + 1)}>
            Try again
          </button>
        </div>
      </>
    );
  }

  const genre = genreLabel(book);
  const available = book.availableCopies ?? book.copiesAvailable ?? book.copies;

  return (
    <>
      {back}
      <article className="detail">
        {book.coverUrl ? (
          <img className="cover" src={book.coverUrl} alt={`Cover of ${book.title}`} />
        ) : (
          <div className="cover cover-generated" style={{ background: coverColor(book.title) }}>
            <span>{book.title}</span>
          </div>
        )}
        <div className="detail-body">
          <h1>{book.title}</h1>
          <p className="author">by {book.author}</p>
          <dl className="facts">
            {genre && (<><dt>Genre</dt><dd>{genre}</dd></>)}
            {book.publishedYear && (<><dt>Published</dt><dd>{book.publishedYear}</dd></>)}
            {book.isbn && (<><dt>ISBN</dt><dd>{book.isbn}</dd></>)}
            {available !== undefined && (<><dt>Copies</dt><dd>{available}</dd></>)}
          </dl>
          {book.description && <p className="description">{book.description}</p>}
        </div>
      </article>
    </>
  );
}
