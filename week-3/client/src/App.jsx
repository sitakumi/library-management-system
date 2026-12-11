import { Link, Route, Routes } from 'react-router-dom';
import HomePage from './pages/HomePage.jsx';
import BookDetail from './pages/BookDetail.jsx';

export default function App() {
  return (
    <>
      <header className="site-header">
        <Link to="/" className="site-title">
          Library Catalog
        </Link>
      </header>
      <main className="container">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/books/:id" element={<BookDetail />} />
          <Route
            path="*"
            element={
              <div className="state-box">
                <h2>Page not found</h2>
                <p>That address doesn’t exist in the catalog.</p>
                <Link to="/" className="btn">Browse all books</Link>
              </div>
            }
          />
        </Routes>
      </main>
    </>
  );
}
