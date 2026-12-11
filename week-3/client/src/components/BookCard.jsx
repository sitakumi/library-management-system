import { Link } from 'react-router-dom';
import { coverColor, genreLabel } from '../utils/books.js';

export default function BookCard({ book }) {
  const genre = genreLabel(book);

  return (
    <Link to={`/books/${book.id}`} className="book-card">
      {book.coverUrl ? (
        <img className="cover" src={book.coverUrl} alt={`Cover of ${book.title}`} loading="lazy" />
      ) : (
        <div className="cover cover-generated" style={{ background: coverColor(book.title) }}>
          <span>{book.title}</span>
        </div>
      )}
      <div className="book-card-body">
        <h3>{book.title}</h3>
        <p className="author">{book.author}</p>
        {genre && <p className="genre-tag">{genre}</p>}
      </div>
    </Link>
  );
}
