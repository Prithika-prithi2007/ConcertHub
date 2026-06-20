import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

const API = 'http://127.0.0.1:5000'

export default function Wishlist() {
  const navigate = useNavigate()
  const [wishlist, setWishlist] = useState([])
  const [loading, setLoading] = useState(true)
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  useEffect(() => {
    if (!user) { navigate('/login'); return }
    fetch(`${API}/api/wishlist?user_id=${user.id}`).then(r => r.json()).then(d => { setWishlist(Array.isArray(d) ? d : []); setLoading(false) })
  }, [])

  const remove = async (event_id) => {
    await fetch(`${API}/api/wishlist/remove`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ user_id: user.id, event_id }) })
    setWishlist(prev => prev.filter(w => w.event_id !== event_id))
  }

  if (loading) return <div style={{ textAlign: 'center', padding: '80px' }}>Loading...</div>

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f5f5f5', padding: 'clamp(24px,4vw,40px) clamp(16px,5vw,60px)' }}>
      <h1 style={{ fontSize: 'clamp(24px,4vw,32px)', fontWeight: 'bold', color: '#1a1f2e', marginBottom: '6px' }}>❤️ My Wishlist</h1>
      <p style={{ color: '#888', marginBottom: '28px', fontSize: '14px' }}>{wishlist.length} saved event(s)</p>

      {wishlist.length === 0 && (
        <div style={{ textAlign: 'center', padding: '60px', backgroundColor: 'white', borderRadius: '16px' }}>
          <div style={{ fontSize: '50px', marginBottom: '12px' }}>🤍</div>
          <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#1a1f2e', marginBottom: '8px' }}>No saved events yet</div>
          <div style={{ color: '#888', marginBottom: '20px' }}>Click ❤️ on any event to save it here</div>
          <button onClick={() => navigate('/events')} style={{ padding: '12px 28px', backgroundColor: '#5a4fcf', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '15px', fontWeight: 'bold' }}>Browse Events</button>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '24px' }}>
        {wishlist.map(item => (
          <div key={item.id} style={{ backgroundColor: 'white', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 2px 16px rgba(0,0,0,0.09)' }}>
            <img src={item.event_image} alt="" style={{ width: '100%', height: '180px', objectFit: 'cover', objectPosition: 'top', display: 'block' }} onError={e => { e.target.src = 'https://placehold.co/400x180?text=🎵' }} />
            <div style={{ padding: '16px' }}>
              <div style={{ fontSize: 'clamp(14px,2vw,17px)', fontWeight: 'bold', color: '#1a1f2e', marginBottom: '8px' }}>{item.event_name}</div>
              <div style={{ fontSize: '13px', color: '#666', marginBottom: '3px' }}>📅 {item.event_date}</div>
              <div style={{ fontSize: '13px', color: '#666', marginBottom: '3px' }}>📍 {item.venue}</div>
              <div style={{ fontSize: '13px', color: '#666', marginBottom: '3px' }}>🎟️ From ₹{item.event_price}</div>
              <div style={{ fontSize: '11px', color: '#bbb', marginBottom: '14px' }}>Saved on {item.added_on}</div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button onClick={() => navigate(`/events/${item.event_id}`)} style={{ flex: 1, padding: '10px', backgroundColor: '#5a4fcf', color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: 'bold', cursor: 'pointer' }}>Book Now</button>
                <button onClick={() => remove(item.event_id)} style={{ padding: '10px 14px', backgroundColor: 'white', color: '#cc0000', border: '1.5px solid #cc0000', borderRadius: '8px', cursor: 'pointer', fontSize: '14px' }}>🗑️</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}