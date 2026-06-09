import { Link } from 'react-router-dom'

const styles = {
  nav: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0 40px',
    height: '60px',
    backgroundColor: '#1a1f2e',
    position: 'sticky',
    top: 0,
    zIndex: 100,
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    textDecoration: 'none',
  },
  logoText: {
    color: '#f5a623',
    fontSize: '22px',
    fontWeight: 'bold',
  },
  navLinks: {
    display: 'flex',
    gap: '30px',
    listStyle: 'none',
  },
  link: {
    color: 'white',
    textDecoration: 'none',
    fontSize: '15px',
  },
}

function Navbar() {
  return (
    <nav style={styles.nav}>
      <Link to="/" style={styles.logo}>
        <span style={{ fontSize: '22px' }}>🎵</span>
        <span style={styles.logoText}>ConcertHub</span>
      </Link>
      <ul style={styles.navLinks}>
        <li><Link to="/" style={styles.link}>Home</Link></li>
        <li><Link to="/events" style={styles.link}>Events</Link></li>
        <li><Link to="/bookings" style={styles.link}>My Bookings</Link></li>
        <li><Link to="/login" style={styles.link}>Login</Link></li>
      </ul>
    </nav>
  )
}

export default Navbar