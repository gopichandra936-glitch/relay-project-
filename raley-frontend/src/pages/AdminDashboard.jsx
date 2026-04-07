import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiCall } from '../utils/api';

const AdminDashboard = ({ user }) => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ totalUsers: 0, totalDrivers: 0, totalBookings: 0, totalRevenue: 0 });
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Settings State
  const [rates, setRates] = useState({ hourly_rate: 15, daily_rate: 100 });
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/login');
      return;
    }
    fetchData();
  }, [user, navigate]);

  const fetchData = async () => {
    try {
      const statsData = await apiCall('/admin/stats');
      setStats(statsData);
      
      const usersData = await apiCall('/admin/users');
      setUsersList(usersData);

      const ratesData = await apiCall('/admin/settings');
      setRates({ hourly_rate: ratesData.hourly_rate, daily_rate: ratesData.daily_rate });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm("Are you sure you want to completely delete this user?")) return;
    try {
      await apiCall(`/admin/users/${id}`, { method: 'DELETE' });
      fetchData(); // Refresh list
    } catch (err) {
      alert(err.message);
    }
  };

  const handleSaveRates = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await apiCall('/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(rates)
      });
      alert('Pricing rates saved successfully!');
    } catch (err) {
      alert(err.message);
    } finally {
      setSavingSettings(false);
    }
  };

  if (loading) return <div>Loading Admin Console...</div>;

  return (
    <div className="glass-panel">
      <h2>Admin Dashboard</h2>
      
      <div className="stats-grid">
        <div className="stat-card glass-panel" style={{ padding: '1.5rem' }}>
          <div className="stat-value">{stats.totalUsers || 0}</div>
          <div style={{ color: 'var(--text-muted)' }}>Total Users</div>
        </div>
        <div className="stat-card glass-panel" style={{ padding: '1.5rem' }}>
          <div className="stat-value">{stats.totalDrivers || 0}</div>
          <div style={{ color: 'var(--text-muted)' }}>Registered Drivers</div>
        </div>
        <div className="stat-card glass-panel" style={{ padding: '1.5rem' }}>
          <div className="stat-value">{stats.totalBookings || 0}</div>
          <div style={{ color: 'var(--text-muted)' }}>Total Bookings</div>
        </div>
        <div className="stat-card glass-panel" style={{ padding: '1.5rem' }}>
          <div className="stat-value">${stats.totalRevenue || 0}</div>
          <div style={{ color: 'var(--text-muted)' }}>Total Revenue</div>
        </div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: 'minmax(300px, 1fr) 2fr', gap: '2rem', marginTop: '2rem' }}>
        
        {/* Settings Panel */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h3 style={{ color: 'var(--primary)' }}>Pricing Engine Control</h3>
          <p style={{ fontSize: '0.9rem', marginBottom: '1.5rem' }}>Set the dynamic costs for clients. Drivers will see their payout based on these metrics.</p>
          
          <form onSubmit={handleSaveRates}>
            <div className="form-group">
              <label className="form-label">Hourly Rate ($)</label>
              <input 
                type="number" 
                className="form-control" 
                value={rates.hourly_rate} 
                onChange={(e) => setRates({...rates, hourly_rate: e.target.value})}
                required 
              />
            </div>
            <div className="form-group">
              <label className="form-label">Daily Rate ($)</label>
              <input 
                type="number" 
                className="form-control" 
                value={rates.daily_rate} 
                onChange={(e) => setRates({...rates, daily_rate: e.target.value})}
                required 
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={savingSettings}>
              {savingSettings ? 'Saving...' : 'Save Pricing Rules'}
            </button>
          </form>
        </div>

        {/* User Management Panel */}
        <div>
          <h3>User Management</h3>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Phone</th>
                  <th>Registered</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {usersList.map(u => (
                  <tr key={u.id}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td><span className="badge badge-accepted">{u.role}</span></td>
                    <td>{u.phone}</td>
                    <td>{new Date(u.created_at).toLocaleDateString()}</td>
                    <td>
                      {u.role !== 'admin' && (
                        <button className="btn btn-danger" style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem' }} onClick={() => handleDeleteUser(u.id)}>
                          Delete
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
};

export default AdminDashboard;
