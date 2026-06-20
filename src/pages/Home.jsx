import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

const API = 'http://127.0.0.1:5000'

function ConcertCard({ concert }) {
  const navigate = useNavigate()
  return (
    <div className="concert-card">
      <div style={{ position: 'relative' }}>
        <img src={concert.image} alt={concert.name} className="card-img"
          onError={e => { e.target.src = 'https://placehold.co/400x200?text=Concert' }} />
      </div>
      <div className="card-body">
        <h2 className="card-title">{concert.name}</h2>
        <p className="card-detail">📍 {concert.venue}</p>
        <p className="card-detail">📅 {concert.date}</p>
        <p className="card-detail">🎟️ From ₹{concert.price}</p>
        <p className="card-detail">💺 {concert.available_seats} seats left</p>
        <button className="card-btn" onClick={() => navigate(`/events/${concert.id}`)}>
          View Details
        </button>
      </div>
    </div>
  )
}

export default function Home() {
  const navigate = useNavigate()
  const [upcoming, setUpcoming] = useState([])
  const [top, setTop] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([
      fetch(`${API}/api/events/upcoming`).then(r => r.json()),
      fetch(`${API}/api/events/top`).then(r => r.json()),
    ]).then(([u, t]) => { setUpcoming(u); setTop(t); setLoading(false) })
      .catch(() => { setError('Cannot connect to server. Make sure Flask is running.'); setLoading(false) })
  }, [])

  return (
    <>
      <style>{`
        .hero {
          background-image: url('https://images.unsplash.com/photo-1540039155733-5bb30b4d5e36?w=1400');
          background-size: cover;
          background-position: center;
          height: 92vh;
          display: flex;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 20px;
          position: relative;
        }
        .hero-overlay {
          position: absolute;
          inset: 0;
          background-color: rgba(0,0,0,0.55);
        }
        .hero-content {
          position: relative;
          z-index: 1;
          max-width: 700px;
          width: 100%;
        }
        .hero-title {
          color: white;
          font-size: 52px;
          font-weight: bold;
          line-height: 1.2;
          margin-bottom: 16px;
        }
        .hero-sub {
          color: #ddd;
          font-size: 18px;
          margin-bottom: 32px;
        }
        .hero-btn {
          background-color: #f5a623;
          color: #1a1f2e;
          border: none;
          padding: 14px 36px;
          font-size: 17px;
          font-weight: bold;
          border-radius: 30px;
          cursor: pointer;
          transition: opacity 0.2s;
        }
        .hero-btn:hover { opacity: 0.9; }
        .section-light {
          padding: 60px;
          background-color: #f5f5f5;
        }
        .section-dark {
          padding: 60px;
          background-color: #1a1f2e;
        }
        .section-title-dark {
          font-size: 32px;
          font-weight: bold;
          margin-bottom: 30px;
          color: #1a1f2e;
          text-align: center;
        }
        .section-title-light {
          font-size: 32px;
          font-weight: bold;
          margin-bottom: 30px;
          color: white;
          text-align: center;
        }
        .cards-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 24px;
        }
        .concert-card {
          background-color: white;
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 4px 16px rgba(0,0,0,0.1);
          transition: transform 0.2s;
        }
        .concert-card:hover { transform: translateY(-4px); }
        .card-img {
          width: 100%;
          height: 200px;
          object-fit: cover;
          object-position: top;
          display: block;
        }
        .card-body { padding: 16px; }
        .card-title {
          font-size: 17px;
          font-weight: bold;
          margin-bottom: 10px;
          color: #1a1f2e;
        }
        .card-detail {
          font-size: 13px;
          color: #555;
          margin-bottom: 4px;
        }
        .card-btn {
          width: 100%;
          padding: 11px;
          background-color: #5a4fcf;
          color: white;
          border: none;
          border-radius: 8px;
          font-size: 14px;
          font-weight: bold;
          cursor: pointer;
          margin-top: 12px;
          transition: opacity 0.2s;
        }
        .card-btn:hover { opacity: 0.9; }

        /* Tablet */
        @media (max-width: 1024px) {
          .hero-title { font-size: 40px; }
          .hero-sub { font-size: 16px; }
          .section-light, .section-dark { padding: 40px 30px; }
          .section-title-dark, .section-title-light { font-size: 26px; }
          .cards-grid { grid-template-columns: repeat(2, 1fr); gap: 20px; }
        }

        /* Mobile */
        @media (max-width: 600px) {
          .hero { height: 80vh; }
          .hero-title { font-size: 26px; }
          .hero-sub { font-size: 14px; margin-bottom: 24px; }
          .hero-btn { padding: 12px 28px; font-size: 15px; }
          .section-light, .section-dark { padding: 30px 16px; }
          .section-title-dark, .section-title-light { font-size: 22px; }
          .cards-grid { grid-template-columns: 1fr; gap: 16px; }
          .card-img { height: 180px; }
        }
      `}</style>

      <div className="hero">
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <h1 className="hero-title">Experience Live Music Like<br />Never Before</h1>
          <p className="hero-sub">Discover trending concerts, reserve premium seats, and create unforgettable memories.</p>
          <button className="hero-btn" onClick={() => navigate('/events')}>Book Now</button>
        </div>
      </div>

      <div className="section-light">
        <h2 className="section-title-dark">🎵 Upcoming Concerts</h2>
        {loading && <p style={{ textAlign: 'center', color: '#888', padding: '30px' }}>Loading...</p>}
        {error && <p style={{ textAlign: 'center', color: '#cc0000', backgroundColor: '#ffe5e5', padding: '14px', borderRadius: '8px' }}>{error}</p>}
        {!loading && !error && (
          <div className="cards-grid">
            {upcoming.map(c => <ConcertCard key={c.id} concert={c} />)}
          </div>
        )}
      </div>

      <div className="section-dark">
        <h2 className="section-title-light">🔥 Top Events</h2>
        {!loading && !error && (
          <div className="cards-grid">
            {top.map(c => <ConcertCard key={c.id} concert={c} />)}
          </div>
        )}
      </div>
    </>
  )
}