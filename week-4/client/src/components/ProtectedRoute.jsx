import { Navigate, useLocation } from 'react-router-dom';
import { getToken } from '../lib/auth';

export default function ProtectedRoute({ children }) {
  const location = useLocation();

  if (!getToken()) {
    // Remember where the user was headed so LoginPage can send them back.
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}
