import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiCall } from '../utils/api';

const DriverDashboard = ({ user }) => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || user.role !== 'driver') {
      navigate('/login');
      return;
    }

    fetchBookings();
  }, [user, navigate]);

  const fetchBookings = async () => {
    try {
      const data = await apiCall(`/bookings/driver/${user.id}`);
      setBookings(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (bookingId, newStatus) => {
    try {
      await apiCall(`/bookings/${bookingId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status: newStatus })
      });
      fetchBookings(); // Refresh list
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div>Loading dashboard...</div>;

  return (
    <div className="glass-panel">
      <div className="flex items-center justify-between" style={{ marginBottom: '2rem' }}>
        <h2>Driver Dashboard</h2>
        <div className="badge badge-gold">Live Requests</div>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Client Name</th>
              <th>Location</th>
              <th>Date & Time</th>
              <th>Job Type</th>
              <th>Expected Payout</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {bookings.length === 0 ? (
              <tr><td colSpan="7" style={{ textAlign: 'center' }}>No bookings received yet.</td></tr>
            ) : null}
            {bookings.map(b => (
              <tr key={b.id}>
                <td>
                  <strong>{b.users.name}</strong><br/>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{b.users.phone}</span>
                </td>
                <td>{b.location}</td>
                <td>{new Date(b.booking_date).toLocaleString()}</td>
                <td>
                  {b.duration_value} {b.duration_type}s
                  {b.payment_method && <><br/><span style={{ fontSize: '0.8rem', color: 'var(--primary)' }}>via {b.payment_method}</span></>}
                </td>
                <td>
                  <strong style={{ color: 'var(--primary)', fontSize: '1.2rem' }}>
                    ${b.total_cost || 0}
                  </strong>
                </td>
                <td><span className={`badge badge-${b.status}`}>{b.status}</span></td>
                <td>
                  {b.status === 'pending' && (
                    <div className="flex" style={{ gap: '0.5rem' }}>
                      <button className="btn btn-success" style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem' }} onClick={() => handleUpdateStatus(b.id, 'accepted')}>Accept</button>
                      <button className="btn btn-danger" style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem' }} onClick={() => handleUpdateStatus(b.id, 'rejected')}>Reject</button>
                    </div>
                  )}
                  {b.status === 'accepted' && (
                    <button className="btn btn-primary" style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem' }} onClick={() => handleUpdateStatus(b.id, 'paid')}>Mark Paid</button>
                  )}
                  {b.status === 'paid' && (
                    <button className="btn btn-success" style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem' }} onClick={() => handleUpdateStatus(b.id, 'completed')}>Complete Trip</button>
                  )}
                  {b.status === 'completed' && (
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Finished</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DriverDashboard;
