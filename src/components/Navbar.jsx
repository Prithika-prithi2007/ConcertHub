import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  const handleLogout = () => {
    localStorage.removeItem('user')
    window.location.href = '/login'
  }

  return (
    <>
      <style>{`
        .navbar {
          background-color: #1a1f2e;
          position: sticky;
          top: 0;
          z-index: 100;
          box-shadow: 0 2px 10px rgba(0,0,0,0.3);
        }
        .navbar-inner {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0 40px;
          height: 60px;
          max-width: 1300px;
          margin: 0 auto;
        }
        .nav-logo {
          display: flex;
          align-items: center;
          gap: 8px;
          text-decoration: none;
        }
        .nav-logo-text {
          color: #f5a623;
          font-size: 20px;
          font-weight: bold;
        }
        .nav-links {
          display: flex;
          gap: 20px;
          list-style: none;
          align-items: center;
          margin: 0;
          padding: 0;
        }
        .nav-link {
          color: white;
          text-decoration: none;
          font-size: 14px;
          transition: color 0.2s;
        }
        .nav-link:hover { color: #f5a623; }
        .nav-hi { color: #f5a623; font-size: 13px; }
        .nav-logout {
          background-color: #f5a623;
          color: #1a1f2e;
          border: none;
          padding: 7px 16px;
          border-radius: 20px;
          font-weight: bold;
          cursor: pointer;
          font-size: 13px;
          transition: opacity 0.2s;
        }
        .nav-logout:hover { opacity: 0.85; }
        .ham-btn {
          display: none;
          background: transparent;
          border: none;
          color: white;
          font-size: 26px;
          cursor: pointer;
          padding: 4px;
        }
        .mobile-menu {
          background-color: #242b3d;
          padding: 16px 24px;
          border-top: 1px solid #333;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .mobile-link {
          color: white;
          text-decoration: none;
          font-size: 15px;
          padding: 10px 0;
          border-bottom: 1px solid #333;
          display: block;
        }
        .mobile-link:last-child { border-bottom: none; }
        .mobile-logout {
          margin-top: 10px;
          width: 100%;
          padding: 12px;
          background-color: #f5a623;
          color: #1a1f2e;
          border: none;
          border-radius: 8px;
          font-weight: bold;
          cursor: pointer;
          font-size: 15px;
        }

        @media (max-width: 900px) {
          .navbar-inner { padding: 0 20px; }
          .nav-links { display: none !important; }
          .ham-btn { display: block !important; }
        }
        @media (max-width: 600px) {
          .navbar-inner { padding: 0 16px; }
          .nav-logo-text { font-size: 18px; }
        }
      `}</style>

      <nav className="navbar">
        <div className="navbar-inner">
          <Link to="/" className="nav-logo">
            <span style={{ fontSize: '20px' }}>🎵</span>
            <span className="nav-logo-text">ConcertHub</span>
          </Link>

          {/* Desktop */}
          <ul className="nav-links">
            <li><Link to="/" className="nav-link">Home</Link></li>
            <li><Link to="/events" className="nav-link">Events</Link></li>
            {user && <li><Link to="/mybookings" className="nav-link">My Bookings</Link></li>}
            {user && <li><Link to="/wishlist" className="nav-link">❤️ Wishlist</Link></li>}
            {user && <li><Link to="/analytics" className="nav-link">📊 Analytics</Link></li>}
            {user && user.is_admin && <li><Link to="/admin" className="nav-link">⚙️ Admin</Link></li>}
            {user ? (
              <>
                <li className="nav-hi">Hi, {user.name.split(' ')[0]}!</li>
                <li><button className="nav-logout" onClick={handleLogout}>Logout</button></li>
              </>
            ) : (
              <li><Link to="/login" className="nav-link">Login</Link></li>
            )}
          </ul>

          {/* Hamburger */}
          <button className="ham-btn" onClick={() => setOpen(!open)}>
            {open ? '✕' : '☰'}
          </button>
        </div>

        {/* Mobile menu */}
        {open && (
          <div className="mobile-menu">
            <Link to="/" className="mobile-link" onClick={() => setOpen(false)}>🏠 Home</Link>
            <Link to="/events" className="mobile-link" onClick={() => setOpen(false)}>🎵 Events</Link>
            {user && <Link to="/mybookings" className="mobile-link" onClick={() => setOpen(false)}>🎟️ My Bookings</Link>}
            {user && <Link to="/wishlist" className="mobile-link" onClick={() => setOpen(false)}>❤️ Wishlist</Link>}
            {user && <Link to="/analytics" className="mobile-link" onClick={() => setOpen(false)}>📊 Analytics</Link>}
            {user && user.is_admin && <Link to="/admin" className="mobile-link" onClick={() => setOpen(false)}>⚙️ Admin</Link>}
            {user ? (
              <button className="mobile-logout" onClick={handleLogout}>Logout</button>
            ) : (
              <Link to="/login" className="mobile-link" onClick={() => setOpen(false)}>🔑 Login</Link>
            )}
          </div>
        )}
      </nav>
    </>
  )
}