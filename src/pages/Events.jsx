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
      fetch(`${API}/api/wishlist?user_id=${user.id}`).then(r => r.json())
        .then(d => { if (Array.isArray(d)) setWishlist(d.map(w => w.event_id)) })
    }
  }, [])

  const toggleWishlist = async (event_id) => {
    if (!user) { navigate('/login'); return }
    const saved = wishlist.includes(event_id)
    await fetch(`${API}/api/wishlist/${saved ? 'remove' : 'add'}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: user.id, event_id }),
    })
    setWishlist(prev => saved ? prev.filter(id => id !== event_id) : [...prev, event_id])
  }

  if (loading) return <div style={{ textAlign: 'center', padding: '60px', fontSize: '18px', color: '#888' }}>Loading events...</div>

  return (
    <>
      <style>{`
        .events-page {
          padding: 40px 60px;
          background-color: #f5f5f5;
          min-height: 90vh;
        }
        .events-toprow {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 28px;
          flex-wrap: wrap;
          gap: 10px;
        }
        .events-title {
          font-size: 36px;
          font-weight: bold;
          color: #1a1f2e;
        }
        .events-count { color: #888; font-size: 14px; }
        .events-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 24px;
        }
        .ev-card {
          background-color: white;
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 4px 16px rgba(0,0,0,0.1);
          position: relative;
          transition: transform 0.2s;
        }
        .ev-card:hover { transform: translateY(-4px); }
        .ev-img-box { position: relative; }
        .ev-img {
          width: 100%;
          height: 200px;
          object-fit: cover;
          object-position: top;
          display: block;
        }
        .ev-heart {
          position: absolute;
          top: 10px;
          right: 10px;
          background-color: rgba(255,255,255,0.92);
          border: none;
          border-radius: 50%;
          width: 36px;
          height: 36px;
          font-size: 17px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 8px rgba(0,0,0,0.15);
          transition: transform 0.2s;
        }
        .ev-heart:hover { transform: scale(1.1); }
        .ev-body { padding: 16px; }
        .ev-badge {
          display: inline-block;
          padding: 3px 10px;
          border-radius: 12px;
          font-size: 11px;
          font-weight: bold;
          margin-bottom: 8px;
        }
        .ev-name {
          font-size: 17px;
          font-weight: bold;
          margin-bottom: 8px;
          color: #1a1f2e;
        }
        .ev-detail {
          font-size: 13px;
          color: #555;
          margin-bottom: 4px;
        }
        .ev-btn {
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
        .ev-btn:hover { opacity: 0.9; }

        @media (max-width: 1024px) {
          .events-page { padding: 30px 30px; }
          .events-title { font-size: 28px; }
          .events-grid { grid-template-columns: repeat(2, 1fr); gap: 20px; }
        }
        @media (max-width: 600px) {
          .events-page { padding: 20px 16px; }
          .events-title { font-size: 24px; }
          .events-grid { grid-template-columns: 1fr; gap: 16px; }
          .ev-img { height: 180px; }
        }
      `}</style>

      <div className="events-page">
        <div className="events-toprow">
          <h1 className="events-title">🎵 All Events</h1>
          <span className="events-count">{events.length} events</span>
        </div>

        <div className="events-grid">
          {events.map(e => {
            const saved = wishlist.includes(e.id)
            return (
              <div key={e.id} className="ev-card">
                <div className="ev-img-box">
                  <img src={e.image} alt={e.name} className="ev-img"
                    onError={ev => { ev.target.src = 'https://placehold.co/400x200?text=Concert' }} />
                  <button className="ev-heart" onClick={() => toggleWishlist(e.id)} title={saved ? 'Remove from wishlist' : 'Add to wishlist'}>
                    {saved ? '❤️' : '🤍'}
                  </button>
                </div>
                <div className="ev-body">
                  <span className="ev-badge" style={{ backgroundColor: e.category === 'upcoming' ? '#e8f4fd' : '#fef3e2', color: e.category === 'upcoming' ? '#1a6fa8' : '#e67e00' }}>
                    {e.category === 'upcoming' ? '🗓️ Upcoming' : '🔥 Top'}
                  </span>
                  <div className="ev-name">{e.name}</div>
                  <p className="ev-detail">📍 {e.venue}</p>
                  <p className="ev-detail">📅 {e.date}</p>
                  <p className="ev-detail">🎟️ From ₹{e.price}</p>
                  <p className="ev-detail">💺 {e.available_seats} seats left</p>
                  <button className="ev-btn" onClick={() => navigate(`/events/${e.id}`)}>View Details</button>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </>
  )
}