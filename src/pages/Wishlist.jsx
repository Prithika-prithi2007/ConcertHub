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
    fetch(`${API}/api/wishlist?user_id=${user.id}`).then(r => r.json())
      .then(d => { setWishlist(Array.isArray(d) ? d : []); setLoading(false) })
  }, [])

  const remove = async (event_id) => {
    await fetch(`${API}/api/wishlist/remove`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ user_id: user.id, event_id }) })
    setWishlist(prev => prev.filter(w => w.event_id !== event_id))
  }

  if (loading) return <div style={{ textAlign: 'center', padding: '80px' }}>Loading...</div>

  return (
    <>
      <style>{`
        .wishlist-page { min-height: 100vh; background-color: #f5f5f5; padding: 40px 60px; }
        .wishlist-title { font-size: 32px; font-weight: bold; color: #1a1f2e; margin-bottom: 6px; }
        .wishlist-sub { color: #888; margin-bottom: 28px; font-size: 14px; }
        .wishlist-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 24px;
        }
        .wish-card { background-color: white; border-radius: 16px; overflow: hidden; box-shadow: 0 2px 16px rgba(0,0,0,0.09); transition: transform 0.2s; }
        .wish-card:hover { transform: translateY(-4px); }
        .wish-img { width: 100%; height: 180px; object-fit: cover; object-position: top; display: block; }
        .wish-body { padding: 16px; }
        .wish-name { font-size: 17px; font-weight: bold; color: #1a1f2e; margin-bottom: 8px; }
        .wish-detail { font-size: 13px; color: #666; margin-bottom: 3px; }
        .wish-saved { font-size: 11px; color: #bbb; margin-bottom: 14px; }
        .wish-btns { display: flex; gap: 10px; }
        .wish-book-btn { flex: 1; padding: 10px; background-color: #5a4fcf; color: white; border: none; border-radius: 8px; font-size: 14px; font-weight: bold; cursor: pointer; transition: opacity 0.2s; }
        .wish-book-btn:hover { opacity: 0.9; }
        .wish-remove-btn { padding: 10px 14px; background-color: white; color: #cc0000; border: 1.5px solid #cc0000; border-radius: 8px; cursor: pointer; font-size: 14px; transition: background-color 0.2s; }
        .wish-remove-btn:hover { background-color: #ffe5e5; }

        @media (max-width: 1024px) {
          .wishlist-page { padding: 30px 30px; }
          .wishlist-title { font-size: 26px; }
          .wishlist-grid { grid-template-columns: repeat(2, 1fr); gap: 20px; }
        }
        @media (max-width: 600px) {
          .wishlist-page { padding: 20px 16px; }
          .wishlist-title { font-size: 22px; }
          .wishlist-grid { grid-template-columns: 1fr; gap: 16px; }
          .wish-img { height: 160px; }
        }
      `}</style>

      <div className="wishlist-page">
        <h1 className="wishlist-title">❤️ My Wishlist</h1>
        <p className="wishlist-sub">{wishlist.length} saved event(s)</p>

        {wishlist.length === 0 && (
          <div style={{ textAlign: 'center', padding: '60px', backgroundColor: 'white', borderRadius: '16px' }}>
            <div style={{ fontSize: '50px', marginBottom: '12px' }}>🤍</div>
            <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#1a1f2e', marginBottom: '8px' }}>No saved events yet</div>
            <div style={{ color: '#888', marginBottom: '20px' }}>Click ❤️ on any event to save it here</div>
            <button onClick={() => navigate('/events')} style={{ padding: '12px 28px', backgroundColor: '#5a4fcf', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '15px', fontWeight: 'bold' }}>Browse Events</button>
          </div>
        )}

        <div className="wishlist-grid">
          {wishlist.map(item => (
            <div key={item.id} className="wish-card">
              <img src={item.event_image} alt="" className="wish-img"
                onError={e => { e.target.src = 'https://placehold.co/400x180?text=🎵' }} />
              <div className="wish-body">
                <div className="wish-name">{item.event_name}</div>
                <p className="wish-detail">📅 {item.event_date}</p>
                <p className="wish-detail">📍 {item.venue}</p>
                <p className="wish-detail">🎟️ From ₹{item.event_price}</p>
                <p className="wish-saved">Saved on {item.added_on}</p>
                <div className="wish-btns">
                  <button className="wish-book-btn" onClick={() => navigate(`/events/${item.event_id}`)}>Book Now</button>
                  <button className="wish-remove-btn" onClick={() => remove(item.event_id)}>🗑️</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}