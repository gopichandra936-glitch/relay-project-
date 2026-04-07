import { Link, useNavigate } from 'react-router-dom';

const Navbar = ({ user, setUser }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('raley_user');
    setUser(null);
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="container flex items-center justify-between">
        <Link to="/" className="logo">Raley.</Link>
        <div className="nav-links flex items-center" style={{ gap: '1.5rem' }}>
          <Link to="/">Home</Link>
          
          {user ? (
            <>
              {user.role === 'user' && <Link to="/book">Book a Driver</Link>}
              {user.role === 'driver' && <Link to="/driver-dashboard">Driver Dashboard</Link>}
              {user.role === 'admin' && <Link to="/admin-dashboard">Admin Dashboard</Link>}
              
              <span style={{ color: 'var(--primary)', fontWeight: 'bold' }}>Hi, {user.name}</span>
              <button onClick={handleLogout} className="btn btn-secondary" style={{ padding: '0.4rem 1rem' }}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary">Log In</Link>
              <Link to="/signup" className="btn btn-primary">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
