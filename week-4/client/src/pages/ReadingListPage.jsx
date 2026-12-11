import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';
import { apiRequest } from '../lib/auth';

export default function ReadingListPage() {
  const { list, removeBook, clearList } = useReadingList();
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const requestBorrow = async () => {
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      await apiRequest('/borrow-requests', {
        method: 'POST',
        body: { bookIds: list.map((b) => b.id) },
        auth: true,
      });
      setSuccess('Borrow request sent.');
      clearList();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (list.length === 0) {
    return (
      <section className="page">
        <h1>Reading list</h1>
        {success && <p className="form-success" role="status">{success}</p>}
        <p>Your reading list is empty. <Link to="/">Browse the catalog</Link> to add books.</p>
      </section>
    );
  }

  return (
    <section className="page">
      <h1>Reading list</h1>
      {error && <p className="form-error" role="alert">{error}</p>}
      <ul className="reading-list">
        {list.map((book) => (
          <li key={book.id}>
            <span>{book.title}{book.author ? ` by ${book.author}` : ''}</span>
            <button type="button" onClick={() => removeBook(book.id)}>Remove</button>
          </li>
        ))}
      </ul>
      <div className="actions">
        <button type="button" onClick={clearList}>Clear list</button>
        <button type="button" onClick={requestBorrow} disabled={submitting}>
          {submitting ? 'Sending…' : 'Request to borrow'}
        </button>
      </div>
    </section>
  );
}
