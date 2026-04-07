import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiCall } from '../utils/api';

const Signup = ({ setUser }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', password: '', role: 'user',
    license_number: '', experience: '', location: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // 1. Sign up the user
      const userData = await apiCall('/auth/signup', {
        method: 'POST',
        body: JSON.stringify({
          name: formData.name, email: formData.email, 
          phone: formData.phone, password: formData.password, role: formData.role
        })
      });

      // 2. If it's a driver, register driver details
      if (formData.role === 'driver') {
        await apiCall('/drivers/register', {
          method: 'POST',
          body: JSON.stringify({
            user_id: userData.user.id,
            license_number: formData.license_number,
            experience: parseInt(formData.experience),
            location: formData.location
          })
        });
      }

      // 3. Auto-login after signup
      const loginData = await apiCall('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: formData.email, password: formData.password })
      });

      localStorage.setItem('raley_user', JSON.stringify(loginData.user));
      setUser(loginData.user);
      
      if (loginData.user.role === 'driver') navigate('/driver-dashboard');
      else navigate('/book');

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel" style={{ maxWidth: '500px', margin: '2rem auto' }}>
      <h2 style={{ textAlign: 'center' }}>Create an Account</h2>
      {error && <div style={{ color: 'var(--danger)', marginBottom: '1rem', textAlign: 'center' }}>{error}</div>}
      
      <form onSubmit={handleSignup}>
        <div className="form-group">
          <label className="form-label">I want to register as a</label>
          <select name="role" className="form-control" value={formData.role} onChange={handleChange}>
            <option value="user">User (Book Drivers)</option>
            <option value="driver">Driver (Find Clients)</option>
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Full Name</label>
          <input type="text" name="name" className="form-control" onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label className="form-label">Email Address</label>
          <input type="email" name="email" className="form-control" onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label className="form-label">Phone Number</label>
          <input type="text" name="phone" className="form-control" onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label className="form-label">Password</label>
          <input type="password" name="password" className="form-control" onChange={handleChange} required />
        </div>

        {/* Extra fields for driver */}
        {formData.role === 'driver' && (
          <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem' }}>
            <h4 style={{ marginBottom: '1rem', color: 'var(--secondary)' }}>Driver Details</h4>
            <div className="form-group">
              <label className="form-label">License Number</label>
              <input type="text" name="license_number" className="form-control" onChange={handleChange} required />
            </div>
            <div className="flex" style={{ gap: '1rem' }}>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">Experience (Years)</label>
                <input type="number" name="experience" className="form-control" onChange={handleChange} required min="1" />
              </div>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">Preferred Location</label>
                <input type="text" name="location" className="form-control" onChange={handleChange} required />
              </div>
            </div>
          </div>
        )}

        <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
          {loading ? 'Creating Account...' : 'Sign Up'}
        </button>
      </form>
    </div>
  );
};

export default Signup;
