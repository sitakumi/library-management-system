import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';
import { apiRequest, extractToken, getUserId, setToken } from '../lib/auth';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { switchUser } = useReadingList();

  const redirectTo = location.state?.from?.pathname || '/';

  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data = await apiRequest('/auth/login', { method: 'POST', body: form });
      const token = extractToken(data);
      if (!token) throw new Error('Login worked but the server sent no token.');
      setToken(token);
      // Stretch: fold the guest reading list into this account's list.
      switchUser(getUserId(), { mergeGuest: true });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="form-card" onSubmit={handleSubmit}>
      <h1>Log in</h1>
      {error && <p className="form-error" role="alert">{error}</p>}

      <label htmlFor="email">Email</label>
      <input id="email" name="email" type="email" value={form.email} onChange={handleChange} required autoComplete="email" />

      <label htmlFor="password">Password</label>
      <input id="password" name="password" type="password" value={form.password} onChange={handleChange} required autoComplete="current-password" />

      <button type="submit" disabled={submitting}>{submitting ? 'Logging in…' : 'Log in'}</button>
      <p>No account yet? <Link to="/register">Register</Link></p>
    </form>
  );
}
