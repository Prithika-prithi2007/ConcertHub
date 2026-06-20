import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

const API = 'http://127.0.0.1:5000'

export default function Events() {
  const navigate = useNavigate()
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [wishlist, setWishlist] = useState([])
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  useEffect(() => {
    fetch(`${API}/api/events`).then(r => r.json()).then(d => { setEvents(d); setLoading(false) })
    if (user) {
      fetch(`${API}/api/wishlist?user_id=${user.id}`).then(r => r.json()).then(d => { if (Array.isArray(d)) setWishlist(d.map(w => w.event_id)) })
    }
  }, [])

  const toggleWishlist = async (event_id) => {
    if (!user) { navigate('/login'); return }
    const saved = wishlist.includes(event_id)
    await fetch(`${API}/api/wishlist/${saved ? 'remove' : 'add'}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ user_id: user.id, event_id }) })
    setWishlist(prev => saved ? prev.filter(id => id !== event_id) : [...prev, event_id])
  }

  if (loading) return <div style={{ textAlign: 'center', padding: '60px', fontSize: '18px', color: '#888' }}>Loading events...</div>

  return (
    <div style={{ padding: 'clamp(24px,4vw,40px) clamp(16px,5vw,60px)', backgroundColor: '#f5f5f5', minHeight: '90vh' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px', flexWrap: 'wrap', gap: '10px' }}>
        <h1 style={{ fontSize: 'clamp(24px,4vw,36px)', fontWeight: 'bold', color: '#1a1f2e' }}>🎵 All Events</h1>
        <span style={{ color: '#888', fontSize: '14px' }}>{events.length} events</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '24px' }}>
        {events.map(e => {
          const saved = wishlist.includes(e.id)
          return (
            <div key={e.id} style={{ backgroundColor: 'white', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 4px 16px rgba(0,0,0,0.1)', position: 'relative' }}>
              <div style={{ position: 'relative' }}>
                <img src={e.image} alt={e.name} style={{ width: '100%', height: '200px', objectFit: 'cover', objectPosition: 'top', display: 'block' }}
                  onError={ev => { ev.target.src = 'https://placehold.co/400x200?text=Concert' }} />
                <button onClick={() => toggleWishlist(e.id)}
                  style={{ position: 'absolute', top: '10px', right: '10px', backgroundColor: 'rgba(255,255,255,0.92)', border: 'none', borderRadius: '50%', width: '36px', height: '36px', fontSize: '17px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}>
                  {saved ? '❤️' : '🤍'}
                </button>
              </div>
              <div style={{ padding: '16px' }}>
                <span style={{ display: 'inline-block', padding: '3px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold', marginBottom: '8px', backgroundColor: e.category === 'upcoming' ? '#e8f4fd' : '#fef3e2', color: e.category === 'upcoming' ? '#1a6fa8' : '#e67e00' }}>
                  {e.category === 'upcoming' ? '🗓️ Upcoming' : '🔥 Top'}
                </span>
                <h2 style={{ fontSize: 'clamp(14px,2vw,17px)', fontWeight: 'bold', marginBottom: '8px', color: '#1a1f2e' }}>{e.name}</h2>
                <p style={{ fontSize: '13px', color: '#555', marginBottom: '3px' }}>📍 {e.venue}</p>
                <p style={{ fontSize: '13px', color: '#555', marginBottom: '3px' }}>📅 {e.date}</p>
                <p style={{ fontSize: '13px', color: '#555', marginBottom: '3px' }}>🎟️ From ₹{e.price}</p>
                <p style={{ fontSize: '13px', color: '#555', marginBottom: '12px' }}>💺 {e.available_seats} seats left</p>
                <button onClick={() => navigate(`/events/${e.id}`)}
                  style={{ width: '100%', padding: '11px', backgroundColor: '#5a4fcf', color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: 'bold', cursor: 'pointer' }}>
                  View Details
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}