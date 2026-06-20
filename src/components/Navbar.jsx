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

  const lnk = { color: 'white', textDecoration: 'none', fontSize: '14px', padding: '10px 0', display: 'block' }

  return (
    <nav style={{ backgroundColor: '#1a1f2e', position: 'sticky', top: 0, zIndex: 100, boxShadow: '0 2px 10px rgba(0,0,0,0.3)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 clamp(16px,4vw,40px)', height: '60px', maxWidth: '1200px', margin: '0 auto' }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
          <span style={{ fontSize: '20px' }}>🎵</span>
          <span style={{ color: '#f5a623', fontSize: '20px', fontWeight: 'bold' }}>ConcertHub</span>
        </Link>

        {/* Desktop */}
        <ul style={{ display: 'flex', gap: '20px', listStyle: 'none', alignItems: 'center', margin: 0 }} className="desk-nav">
          <li><Link to="/" style={{ color: 'white', textDecoration: 'none', fontSize: '14px' }}>Home</Link></li>
          <li><Link to="/events" style={{ color: 'white', textDecoration: 'none', fontSize: '14px' }}>Events</Link></li>
          {user && <li><Link to="/mybookings" style={{ color: 'white', textDecoration: 'none', fontSize: '14px' }}>My Bookings</Link></li>}
          {user && <li><Link to="/wishlist" style={{ color: 'white', textDecoration: 'none', fontSize: '14px' }}>❤️ Wishlist</Link></li>}
          {user && <li><Link to="/analytics" style={{ color: 'white', textDecoration: 'none', fontSize: '14px' }}>📊 Analytics</Link></li>}
          {user && user.is_admin && <li><Link to="/admin" style={{ color: 'white', textDecoration: 'none', fontSize: '14px' }}>⚙️ Admin</Link></li>}
          {user ? (
            <>
              <li style={{ color: '#f5a623', fontSize: '13px' }}>Hi, {user.name.split(' ')[0]}!</li>
              <li><button onClick={handleLogout} style={{ backgroundColor: '#f5a623', color: '#1a1f2e', border: 'none', padding: '7px 16px', borderRadius: '20px', fontWeight: 'bold', cursor: 'pointer', fontSize: '13px' }}>Logout</button></li>
            </>
          ) : (
            <li><Link to="/login" style={{ color: 'white', textDecoration: 'none', fontSize: '14px' }}>Login</Link></li>
          )}
        </ul>

        {/* Hamburger */}
        <button onClick={() => setOpen(!open)} className="ham-btn" style={{ backgroundColor: 'transparent', border: 'none', color: 'white', fontSize: '26px', cursor: 'pointer', display: 'none' }}>
          {open ? '✕' : '☰'}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div style={{ backgroundColor: '#242b3d', padding: '16px clamp(16px,4vw,40px)', borderTop: '1px solid #333' }}>
          <Link to="/" style={lnk} onClick={() => setOpen(false)}>🏠 Home</Link>
          <Link to="/events" style={lnk} onClick={() => setOpen(false)}>🎵 Events</Link>
          {user && <Link to="/mybookings" style={lnk} onClick={() => setOpen(false)}>🎟️ My Bookings</Link>}
          {user && <Link to="/wishlist" style={lnk} onClick={() => setOpen(false)}>❤️ Wishlist</Link>}
          {user && <Link to="/analytics" style={lnk} onClick={() => setOpen(false)}>📊 Analytics</Link>}
          {user && user.is_admin && <Link to="/admin" style={lnk} onClick={() => setOpen(false)}>⚙️ Admin</Link>}
          {user ? (
            <button onClick={handleLogout} style={{ marginTop: '8px', width: '100%', padding: '10px', backgroundColor: '#f5a623', color: '#1a1f2e', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', fontSize: '14px' }}>Logout</button>
          ) : (
            <Link to="/login" style={lnk} onClick={() => setOpen(false)}>🔑 Login</Link>
          )}
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .desk-nav { display: none !important; }
          .ham-btn { display: block !important; }
        }
      `}</style>
    </nav>
  )
}