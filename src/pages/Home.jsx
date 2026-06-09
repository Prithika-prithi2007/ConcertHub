import { useNavigate } from 'react-router-dom'

const concerts = [
  {
    id: 1,
    name: 'AR Rahman Live in Chennai',
    venue: 'Chennai Trade Centre',
    date: 'July 20, 2026',
    price: '₹1,499',
    image:  '/images/arrahman.jpg',

  },
  {
    id: 2,
    name: 'Anirudh Hukum World Tour',
    venue: 'Bangalore Palace Grounds',
    date: 'August 10, 2026',
    price: '₹1,999',
    image: '/images/anirudh.jpg',
  },

  {
    id: 3,
    name: 'Yuvan Shankar Raja Live',
    venue: 'Nehru Indoor Stadium',
    date: 'September 05, 2026',
    price: '₹1,299',
    image: '/images/yuvan.jpg',
  },
]

const topEvents = [
  {
    id: 4,
    name: 'Diljit Dosanjh - Dil-Luminati',
    venue: 'DY Patil Stadium, Mumbai',
    date: 'October 12, 2026',
    price: '₹2,499',
    image: '/images/diljit.jpg',
  },
  {
    id: 5,
    name: 'Arijit Singh World Tour',
    venue: 'MMRDA Grounds, Mumbai',
    date: 'November 5, 2026',
    price: '₹3,999',
    image:  '/images/arjit.jpg',
  },
  {
    id: 6,
    name: 'Harris Jayaraj Night',
    venue: 'Express Avenue, Chennai',
    date: 'December 1, 2026',
    price: '₹1,799',
    image:  '/images/harris.jpg',
  },
]

const styles = {
  hero: {
    backgroundImage: 'url(https://images.unsplash.com/photo-1540039155733-5bb30b4d5e36?w=1400)',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    height: '92vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    padding: '0 20px',
    position: 'relative',
  },
  overlay: {
    position: 'absolute',
    inset: 0,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  heroContent: {
    position: 'relative',
    zIndex: 1,
  },
  heading: {
    color: 'white',
    fontSize: '52px',
    fontWeight: 'bold',
    lineHeight: 1.2,
    marginBottom: '16px',
  },
  subtext: {
    color: '#ddd',
    fontSize: '18px',
    marginBottom: '32px',
    maxWidth: '600px',
  },
  bookBtn: {
    backgroundColor: '#f5a623',
    color: '#1a1f2e',
    border: 'none',
    padding: '14px 36px',
    fontSize: '17px',
    fontWeight: 'bold',
    borderRadius: '30px',
    cursor: 'pointer',
  },
  section: {
    padding: '60px 60px',
    backgroundColor: '#f5f5f5',
  },
  sectionDark: {
    padding: '60px 60px',
    backgroundColor: '#1a1f2e',
  },
  sectionTitle: {
    fontSize: '32px',
    fontWeight: 'bold',
    marginBottom: '36px',
    color: '#1a1f2e',
    textAlign: 'center',
  },
  sectionTitleLight: {
    fontSize: '32px',
    fontWeight: 'bold',
    marginBottom: '36px',
    color: 'white',
    textAlign: 'center',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '28px',
  },
  card: {
    backgroundColor: 'white',
    borderRadius: '16px',
    overflow: 'hidden',
    boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
    transition: 'transform 0.2s',
  },
  img: {
    width: '100%',
    height: '220px',
    objectFit: 'cover',
    objectPosition: 'top',
  },
  cardBody: {
    padding: '20px',
  },
  cardTitle: {
    fontSize: '18px',
    fontWeight: 'bold',
    marginBottom: '10px',
    color: '#1a1f2e',
  },
  detail: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '5px',
    color: '#555',
    fontSize: '13px',
  },
  viewBtn: {
    marginTop: '14px',
    width: '100%',
    padding: '11px',
    backgroundColor: '#5a4fcf',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '15px',
    fontWeight: 'bold',
    cursor: 'pointer',
  },
}

function ConcertCard({ concert }) {
  return (
    <div style={styles.card}>
      <img src={concert.image} alt={concert.name} style={styles.img} />
      <div style={styles.cardBody}>
        <h2 style={styles.cardTitle}>{concert.name}</h2>
        <p style={styles.detail}>📍 {concert.venue}</p>
        <p style={styles.detail}>📅 {concert.date}</p>
        <p style={styles.detail}>🎟️ Starting from {concert.price}</p>
        <button style={styles.viewBtn}>View Details</button>
      </div>
    </div>
  )
}

function Home() {
  const navigate = useNavigate()

  return (
    <div>
      {/* Hero Section */}
      <div style={styles.hero}>
        <div style={styles.overlay}></div>
        <div style={styles.heroContent}>
          <h1 style={styles.heading}>Experience Live Music Like<br />Never Before</h1>
          <p style={styles.subtext}>
            Discover trending concerts, reserve premium seats, and create unforgettable memories with your favorite artists.
          </p>
          <button style={styles.bookBtn} onClick={() => navigate('/events')}>
            Book Now
          </button>
        </div>
      </div>

      {/* Upcoming Concerts Section */}
      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>🎵 Upcoming Concerts</h2>
        <div style={styles.grid}>
          {concerts.map(c => <ConcertCard key={c.id} concert={c} />)}
        </div>
      </div>

      {/* Top Events Section */}
      <div style={styles.sectionDark}>
        <h2 style={styles.sectionTitleLight}>🔥 Top Events</h2>
        <div style={styles.grid}>
          {topEvents.map(c => <ConcertCard key={c.id} concert={c} />)}
        </div>
      </div>
    </div>
  )
}

export default Home