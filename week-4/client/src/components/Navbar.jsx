import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';
import { clearToken, getToken } from '../lib/auth';

export default function Navbar() {
  const { count, switchUser } = useReadingList();
  const navigate = useNavigate();
  useLocation(); // re-render on navigation so the login/logout links stay current
  const loggedIn = Boolean(getToken());

  const handleLogout = () => {
    clearToken();
    switchUser(null); // back to the guest reading list
    navigate('/');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">Library</Link>
      <div className="navbar-links">
        <NavLink to="/">Catalog</NavLink>
        <NavLink to="/book-space">Book a space</NavLink>
        <NavLink to="/reading-list">
          Reading list <span className="badge" aria-label={`${count} books in reading list`}>{count}</span>
        </NavLink>
        {loggedIn ? (
          <button type="button" onClick={handleLogout}>Log out</button>
        ) : (
          <>
            <NavLink to="/login">Log in</NavLink>
            <NavLink to="/register">Register</NavLink>
          </>
        )}
      </div>
    </nav>
  );
}
