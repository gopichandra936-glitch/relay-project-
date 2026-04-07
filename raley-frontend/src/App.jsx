import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useState, useEffect } from 'react';

// Common Components
import Navbar from './components/Navbar';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import BookDriver from './pages/BookDriver';
import DriverDashboard from './pages/DriverDashboard';
import AdminDashboard from './pages/AdminDashboard';

function App() {
  const [user, setUser] = useState(null);

  // Check for logged-in user on load
  useEffect(() => {
    const storedUser = localStorage.getItem('raley_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  return (
    <Router>
      <div className="video-background-container">
        <video autoPlay loop muted playsInline className="video-bg">
          <source src="/custom-bg.mp4" type="video/mp4" />
        </video>
        <div className="video-overlay"></div>
      </div>
      <div className="app">
        <Navbar user={user} setUser={setUser} />
        <main className="container" style={{ padding: '2rem 1.5rem', position: 'relative', zIndex: 1 }}>
          <Routes>
            <Route path="/" element={<Home user={user} />} />
            <Route path="/login" element={<Login setUser={setUser} />} />
            <Route path="/signup" element={<Signup setUser={setUser} />} />
            <Route path="/book" element={<BookDriver user={user} />} />
            <Route path="/driver-dashboard" element={<DriverDashboard user={user} />} />
            <Route path="/admin-dashboard" element={<AdminDashboard user={user} />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
