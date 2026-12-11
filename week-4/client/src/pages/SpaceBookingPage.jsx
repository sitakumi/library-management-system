import { useEffect, useState } from 'react';
import { apiRequest } from '../lib/auth';

// Used if GET /spaces is not available yet.
const FALLBACK_SPACES = [
  { id: 'study-room-1', name: 'Study Room 1' },
  { id: 'study-room-2', name: 'Study Room 2' },
  { id: 'computer-lab', name: 'Computer Lab' },
  { id: 'meeting-room', name: 'Meeting Room' },
];

const today = () => new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD in local time

const emptyForm = { spaceId: '', date: '', startTime: '', endTime: '' };

export default function SpaceBookingPage() {
  const [spaces, setSpaces] = useState(FALLBACK_SPACES);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiRequest('/spaces')
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setSpaces(data);
      })
      .catch(() => {}); // keep the fallback list
  }, []);

  const handleChange = (e) => {
    setSuccess('');
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (form.endTime <= form.startTime) {
      setError('End time must be after start time.');
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest('/bookings', { method: 'POST', body: form, auth: true });
      const spaceName = spaces.find((s) => String(s.id) === form.spaceId)?.name ?? 'the space';
      setSuccess(`Booked ${spaceName} on ${form.date}, ${form.startTime}–${form.endTime}.`);
      setForm(emptyForm);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="form-card" onSubmit={handleSubmit}>
      <h1>Book a space</h1>
      {error && <p className="form-error" role="alert">{error}</p>}
      {success && <p className="form-success" role="status">{success}</p>}

      <label htmlFor="spaceId">Space</label>
      <select id="spaceId" name="spaceId" value={form.spaceId} onChange={handleChange} required>
        <option value="">Choose a space</option>
        {spaces.map((s) => (
          <option key={s.id} value={s.id}>{s.name}</option>
        ))}
      </select>

      <label htmlFor="date">Date</label>
      <input id="date" name="date" type="date" min={today()} value={form.date} onChange={handleChange} required />

      <label htmlFor="startTime">Start time</label>
      <input id="startTime" name="startTime" type="time" value={form.startTime} onChange={handleChange} required />

      <label htmlFor="endTime">End time</label>
      <input id="endTime" name="endTime" type="time" value={form.endTime} onChange={handleChange} required />

      <button type="submit" disabled={submitting}>{submitting ? 'Booking…' : 'Book space'}</button>
    </form>
  );
}
