import { Link } from 'react-router-dom';

const Home = ({ user }) => {
  return (
    <div className="glass-panel" style={{ textAlign: 'center', padding: '4rem 2rem', marginTop: '2rem' }}>
      <h1 style={{ fontSize: '3rem', color: 'var(--primary)' }}>Welcome to Raley</h1>
      <p style={{ fontSize: '1.2rem', maxWidth: '600px', margin: '0 auto 2rem' }}>
        The most reliable and premium driver appointment system. Book professional drivers instantly or join our fleet.
      </p>
      
      {!user ? (
        <div className="flex items-center justify-center" style={{ gap: '1rem' }}>
          <Link to="/signup" className="btn btn-primary">Join Raley</Link>
          <Link to="/login" className="btn btn-secondary">Login</Link>
        </div>
      ) : (
        <div className="flex items-center justify-center" style={{ gap: '1rem' }}>
          {user.role === 'user' && <Link to="/book" className="btn btn-primary">Book Now</Link>}
          {user.role === 'driver' && <Link to="/driver-dashboard" className="btn btn-primary">Go to Dashboard</Link>}
          {user.role === 'admin' && <Link to="/admin-dashboard" className="btn btn-primary">Admin Console</Link>}
        </div>
      )}
    </div>
  );
};

export default Home;
