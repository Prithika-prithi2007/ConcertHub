import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

const API = 'http://127.0.0.1:5000'

export default function Analytics() {
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  useEffect(() => {
    if (!user) { navigate('/login'); return }
    fetch(`${API}/api/analytics?user_id=${user.id}`).then(r => r.json()).then(d => { setData(d); setLoading(false) })
  }, [])

  if (loading) return <div style={{ textAlign: 'center', padding: '80px', fontSize: '18px' }}>Loading...</div>

  if (!data || data.total_booked === 0) return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f5f5f5', padding: 'clamp(24px,4vw,40px) clamp(16px,5vw,60px)' }}>
      <h1 style={{ fontSize: 'clamp(24px,4vw,32px)', fontWeight: 'bold', color: '#1a1f2e', marginBottom: '30px' }}>📊 My Analytics</h1>
      <div style={{ textAlign: 'center', padding: '60px', backgroundColor: 'white', borderRadius: '16px' }}>
        <div style={{ fontSize: '48px', marginBottom: '12px' }}>📊</div>
        <div style={{ fontSize: '18px', color: '#888', marginBottom: '20px' }}>No data yet. Book some events first!</div>
        <button onClick={() => navigate('/events')} style={{ padding: '12px 28px', backgroundColor: '#5a4fcf', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '15px', fontWeight: 'bold' }}>Browse Events</button>
      </div>
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f5f5f5', padding: 'clamp(24px,4vw,40px) clamp(16px,5vw,60px)' }}>
      <h1 style={{ fontSize: 'clamp(24px,4vw,32px)', fontWeight: 'bold', color: '#1a1f2e', marginBottom: '6px' }}>📊 My Analytics</h1>
      <p style={{ color: '#888', marginBottom: '30px', fontSize: '14px' }}>Your booking summary</p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '20px', marginBottom: '30px' }}>
        {[
          { icon: '🎟️', label: 'Total Events Booked', value: data.total_booked, sub: 'confirmed bookings', bg: 'linear-gradient(135deg,#5a4fcf,#7c3aed)' },
          { icon: '💰', label: 'Total Money Spent', value: `₹${data.money_spent.toLocaleString()}`, sub: 'across all bookings', bg: 'linear-gradient(135deg,#f5a623,#e67e00)' },
          { icon: '❤️', label: 'Favourite Category', value: data.favorite_category, sub: 'most booked', bg: 'linear-gradient(135deg,#11998e,#38ef7d)' },
        ].map(card => (
          <div key={card.label} style={{ background: card.bg, borderRadius: '20px', padding: 'clamp(20px,3vw,32px)', color: 'white', boxShadow: '0 4px 20px rgba(0,0,0,0.12)' }}>
            <div style={{ fontSize: '32px', marginBottom: '10px' }}>{card.icon}</div>
            <div style={{ fontSize: '13px', opacity: 0.85, marginBottom: '6px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '1px' }}>{card.label}</div>
            <div style={{ fontSize: 'clamp(24px,4vw,38px)', fontWeight: 'bold', lineHeight: 1 }}>{card.value}</div>
            <div style={{ fontSize: '12px', opacity: 0.7, marginTop: '6px' }}>{card.sub}</div>
          </div>
        ))}
      </div>

      <div style={{ backgroundColor: 'white', borderRadius: '16px', padding: 'clamp(16px,3vw,28px)', marginBottom: '20px', boxShadow: '0 2px 12px rgba(0,0,0,0.07)' }}>
        <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#1a1f2e', marginBottom: '16px' }}>🕐 Recent Activity</div>
        {data.recent_activity.map((item, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #f5f5f5' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#5a4fcf' }}></div>
              <div>
                <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#1a1f2e' }}>✓ {item.event_name}</div>
                <div style={{ fontSize: '12px', color: '#aaa' }}>Seats: {item.seats} · {item.booked_at}</div>
              </div>
            </div>
            <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#5a4fcf' }}>₹{item.total}</div>
          </div>
        ))}
      </div>
    </div>
  )
}