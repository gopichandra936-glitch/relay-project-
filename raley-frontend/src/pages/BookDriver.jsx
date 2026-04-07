import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiCall } from '../utils/api';

const BookDriver = ({ user }) => {
  const navigate = useNavigate();
  const [drivers, setDrivers] = useState([]);
  const [rates, setRates] = useState({ hourly_rate: 15, daily_rate: 100 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [costPreview, setCostPreview] = useState(0);
  
  const [formData, setFormData] = useState({
    driver_id: '',
    location: '',
    booking_date: '',
    duration_type: 'hourly',
    duration_value: 1,
    payment_method: 'credit_card'
  });

  useEffect(() => {
    if (!user || user.role !== 'user') {
      navigate('/login');
      return;
    }

    const fetchData = async () => {
      try {
        const driversData = await apiCall('/drivers/available');
        setDrivers(driversData);

        const ratesData = await apiCall('/admin/settings');
        setRates({ hourly_rate: ratesData.hourly_rate, daily_rate: ratesData.daily_rate });
      } catch (err) {
        setError('Failed to load data from server.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user, navigate]);

  // Recalculate cost when duration changes
  useEffect(() => {
    const rate = formData.duration_type === 'hourly' ? rates.hourly_rate : rates.daily_rate;
    setCostPreview(rate * formData.duration_value);
  }, [formData.duration_type, formData.duration_value, rates]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.driver_id) return alert("Please select a driver from the right panel!");

    try {
      await apiCall('/bookings', {
        method: 'POST',
        body: JSON.stringify({
          user_id: user.id,
          driver_id: formData.driver_id,
          location: formData.location,
          booking_date: formData.booking_date,
          duration_type: formData.duration_type,
          duration_value: formData.duration_value,
          total_cost: costPreview,
          payment_method: formData.payment_method
        })
      });
      alert('Booking & Payment successful!');
      
      // Navigate to user's dashboard or history if we had one.
      // For now, redirect home so they see it worked.
      navigate('/');
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div style={{ textAlign: 'center' }}>Loading...</div>;

  return (
    <div className="grid" style={{ gridTemplateColumns: 'minmax(300px, 1.2fr) 1fr', alignItems: 'start', gap: '2rem' }}>
      
      <div className="glass-panel">
        <h2>Book & Pay</h2>
        {error && <div style={{ color: 'var(--danger)' }}>{error}</div>}
        
        <form onSubmit={handleSubmit}>
          
          <div className="form-group">
            <label className="form-label">Pickup Location</label>
            <input type="text" className="form-control" required 
              onChange={e => setFormData({...formData, location: e.target.value})} 
            />
          </div>
          
          <div className="form-group">
            <label className="form-label">Date & Time</label>
            <input type="datetime-local" className="form-control" required 
              onChange={e => setFormData({...formData, booking_date: e.target.value})} 
            />
          </div>
          
          <div className="flex" style={{ gap: '1rem' }}>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">Booking Type</label>
              <select className="form-control" value={formData.duration_type} onChange={e => setFormData({...formData, duration_type: e.target.value})}>
                <option value="hourly">Hourly (${rates.hourly_rate}/hr)</option>
                <option value="daily">Daily (${rates.daily_rate}/day)</option>
              </select>
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">Duration ({formData.duration_type === 'hourly' ? 'hours' : 'days'})</label>
              <input type="number" className="form-control" min="1" required 
                value={formData.duration_value}
                onChange={e => setFormData({...formData, duration_value: parseInt(e.target.value) || 1})} 
              />
            </div>
          </div>

          {/* Pricing Display */}
          <div style={{ background: 'rgba(212, 175, 55, 0.1)', border: '1px solid var(--primary)', padding: '1rem', borderRadius: '12px', marginBottom: '1.5rem', textAlign: 'center' }}>
            <span style={{ color: 'var(--text-muted)' }}>Estimated Cost</span>
            <div style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--primary)', margin: '0.5rem 0' }}>
              ${costPreview.toFixed(2)}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Payment Method</label>
            <select className="form-control" value={formData.payment_method} onChange={e => setFormData({...formData, payment_method: e.target.value})}>
              <option value="credit_card">Credit Card</option>
              <option value="paypal">PayPal</option>
              <option value="cash">Cash to Driver</option>
            </select>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Pay & Confirm Booking</button>
        </form>
      </div>

      <div className="glass-panel">
        <h2>Select a Driver</h2>
        <p style={{ fontSize: '0.9rem', marginBottom: '1.5rem' }}>Please select one of the available drivers below before confirming your booking.</p>
        
        <div className="grid">
          {drivers.length === 0 ? <p>No drivers available right now.</p> : null}
          {drivers.map(driver => (
            <div key={driver.user_id} className={`flex items-center justify-between ${formData.driver_id === driver.user_id ? 'selected' : ''}`} 
                 style={{ 
                   padding: '1rem', 
                   background: formData.driver_id === driver.user_id ? 'rgba(212, 175, 55, 0.2)' : 'rgba(0,0,0,0.3)', 
                   border: formData.driver_id === driver.user_id ? '1px solid var(--primary)' : '1px solid transparent',
                   borderRadius: '12px',
                   transition: 'all 0.3s ease'
                 }}>
              <div>
                <h4 style={{ margin: 0, color: formData.driver_id === driver.user_id ? 'var(--primary)' : 'inherit' }}>{driver.users.name}</h4>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  📍 {driver.location} • ⭐ {driver.experience} yrs exp.
                </div>
              </div>
              <button 
                type="button"
                className={formData.driver_id === driver.user_id ? "btn btn-primary" : "btn btn-secondary"} 
                style={{ fontSize: '0.8rem', padding: '0.5rem 1rem' }}
                onClick={() => setFormData({...formData, driver_id: driver.user_id})}
              >
                {formData.driver_id === driver.user_id ? "Selected" : "Select"}
              </button>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

export default BookDriver;
