import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

const API = 'http://127.0.0.1:5000'

function ConcertCard({ concert }) {
  const navigate = useNavigate()
  return (
    <div style={{ backgroundColor: 'white', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 4px 16px rgba(0,0,0,0.1)' }}>
      <img src={concert.image} alt={concert.name}
        style={{ width: '100%', height: '200px', objectFit: 'cover', objectPosition: 'top', display: 'block' }}
        onError={e => { e.target.src = 'https://placehold.co/400x200?text=Concert' }} />
      <div style={{ padding: '16px' }}>
        <h2 style={{ fontSize: 'clamp(14px,2vw,17px)', fontWeight: 'bold', marginBottom: '10px', color: '#1a1f2e' }}>{concert.name}</h2>
        <p style={{ fontSize: '13px', color: '#555', marginBottom: '4px' }}>📍 {concert.venue}</p>
        <p style={{ fontSize: '13px', color: '#555', marginBottom: '4px' }}>📅 {concert.date}</p>
        <p style={{ fontSize: '13px', color: '#555', marginBottom: '4px' }}>🎟️ From ₹{concert.price}</p>
        <p style={{ fontSize: '13px', color: '#555', marginBottom: '12px' }}>💺 {concert.available_seats} seats left</p>
        <button onClick={() => navigate(`/events/${concert.id}`)}
          style={{ width: '100%', padding: '11px', backgroundColor: '#5a4fcf', color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: 'bold', cursor: 'pointer' }}>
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
      .catch(() => { setError('Cannot connect to server'); setLoading(false) })
  }, [])

  const grid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '24px' }

  return (
    <div>
      {/* Hero */}
      <div style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1540039155733-5bb30b4d5e36?w=1400)', backgroundSize: 'cover', backgroundPosition: 'center', height: '92vh', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '20px', position: 'relative' }}>
        <div style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.55)' }}></div>
        <div style={{ position: 'relative', zIndex: 1, maxWidth: '700px' }}>
          <h1 style={{ color: 'white', fontSize: 'clamp(26px,5vw,52px)', fontWeight: 'bold', lineHeight: 1.2, marginBottom: '16px' }}>Experience Live Music Like<br />Never Before</h1>
          <p style={{ color: '#ddd', fontSize: 'clamp(14px,2vw,18px)', marginBottom: '32px' }}>Discover trending concerts, reserve premium seats, and create unforgettable memories.</p>
          <button onClick={() => navigate('/events')} style={{ backgroundColor: '#f5a623', color: '#1a1f2e', border: 'none', padding: 'clamp(10px,2vw,14px) clamp(24px,4vw,36px)', fontSize: 'clamp(14px,2vw,17px)', fontWeight: 'bold', borderRadius: '30px', cursor: 'pointer' }}>
            Book Now
          </button>
        </div>
      </div>

      {/* Upcoming */}
      <div style={{ padding: 'clamp(30px,5vw,60px) clamp(16px,5vw,60px)', backgroundColor: '#f5f5f5' }}>
        <h2 style={{ fontSize: 'clamp(22px,3vw,32px)', fontWeight: 'bold', marginBottom: '28px', color: '#1a1f2e', textAlign: 'center' }}>🎵 Upcoming Concerts</h2>
        {loading && <p style={{ textAlign: 'center', color: '#888' }}>Loading...</p>}
        {error && <p style={{ textAlign: 'center', color: '#cc0000', backgroundColor: '#ffe5e5', padding: '14px', borderRadius: '8px' }}>{error}</p>}
        {!loading && !error && <div style={grid}>{upcoming.map(c => <ConcertCard key={c.id} concert={c} />)}</div>}
      </div>

      {/* Top */}
      <div style={{ padding: 'clamp(30px,5vw,60px) clamp(16px,5vw,60px)', backgroundColor: '#1a1f2e' }}>
        <h2 style={{ fontSize: 'clamp(22px,3vw,32px)', fontWeight: 'bold', marginBottom: '28px', color: 'white', textAlign: 'center' }}>🔥 Top Events</h2>
        {!loading && !error && <div style={grid}>{top.map(c => <ConcertCard key={c.id} concert={c} />)}</div>}
      </div>
    </div>
  )
}