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
    <>
      <style>{`.analytics-page { padding: 40px 60px; } @media(max-width:1024px){.analytics-page{padding:30px 30px;}} @media(max-width:600px){.analytics-page{padding:20px 16px;}}`}</style>
      <div className="analytics-page">
        <h1 style={{ fontSize: 'clamp(22px,4vw,32px)', fontWeight: 'bold', color: '#1a1f2e', marginBottom: '30px' }}>📊 My Analytics</h1>
        <div style={{ textAlign: 'center', padding: '60px', backgroundColor: 'white', borderRadius: '16px' }}>
          <div style={{ fontSize: '48px', marginBottom: '12px' }}>📊</div>
          <div style={{ fontSize: '18px', color: '#888', marginBottom: '20px' }}>No data yet. Book some events first!</div>
          <button onClick={() => navigate('/events')} style={{ padding: '12px 28px', backgroundColor: '#5a4fcf', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '15px', fontWeight: 'bold' }}>Browse Events</button>
        </div>
      </div>
    </>
  )

  return (
    <>
      <style>{`
        .analytics-page { min-height: 100vh; background-color: #f5f5f5; padding: 40px 60px; }
        .analytics-title { font-size: 32px; font-weight: bold; color: #1a1f2e; margin-bottom: 6px; }
        .analytics-sub { color: #888; margin-bottom: 30px; font-size: 14px; }
        .stat-cards {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
          margin-bottom: 30px;
        }
        .stat-card {
          border-radius: 20px;
          padding: 28px;
          color: white;
          box-shadow: 0 4px 20px rgba(0,0,0,0.12);
        }
        .stat-icon { font-size: 32px; margin-bottom: 10px; }
        .stat-label { font-size: 12px; opacity: 0.85; margin-bottom: 6px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; }
        .stat-value { font-size: 36px; font-weight: bold; line-height: 1; }
        .stat-sub { font-size: 12px; opacity: 0.7; margin-top: 6px; }
        .analytics-section { background-color: white; border-radius: 16px; padding: 24px; margin-bottom: 20px; box-shadow: 0 2px 12px rgba(0,0,0,0.07); }
        .analytics-section-title { font-size: 18px; font-weight: bold; color: #1a1f2e; margin-bottom: 16px; }
        .activity-item { display: flex; justify-content: space-between; align-items: center; padding: 12px 0; border-bottom: 1px solid #f5f5f5; }
        .activity-dot { width: 8px; height: 8px; border-radius: 50%; background-color: #5a4fcf; flex-shrink: 0; }

        @media (max-width: 1024px) {
          .analytics-page { padding: 30px 30px; }
          .analytics-title { font-size: 26px; }
          .stat-cards { grid-template-columns: repeat(2, 1fr); }
          .stat-value { font-size: 28px; }
        }
        @media (max-width: 600px) {
          .analytics-page { padding: 20px 16px; }
          .analytics-title { font-size: 22px; }
          .stat-cards { grid-template-columns: 1fr; }
          .stat-card { padding: 20px; }
          .stat-value { font-size: 32px; }
        }
      `}</style>

      <div className="analytics-page">
        <h1 className="analytics-title">📊 My Analytics</h1>
        <p className="analytics-sub">Your complete booking summary</p>

        <div className="stat-cards">
          <div className="stat-card" style={{ background: 'linear-gradient(135deg,#5a4fcf,#7c3aed)' }}>
            <div className="stat-icon">🎟️</div>
            <div className="stat-label">Total Events Booked</div>
            <div className="stat-value">{data.total_booked}</div>
            <div className="stat-sub">confirmed bookings</div>
          </div>
          <div className="stat-card" style={{ background: 'linear-gradient(135deg,#f5a623,#e67e00)' }}>
            <div className="stat-icon">💰</div>
            <div className="stat-label">Total Money Spent</div>
            <div className="stat-value">₹{data.money_spent.toLocaleString()}</div>
            <div className="stat-sub">across all bookings</div>
          </div>
          <div className="stat-card" style={{ background: 'linear-gradient(135deg,#11998e,#38ef7d)' }}>
            <div className="stat-icon">❤️</div>
            <div className="stat-label">Favourite Category</div>
            <div className="stat-value" style={{ fontSize: '26px' }}>🎵 {data.favorite_category}</div>
            <div className="stat-sub">most booked category</div>
          </div>
        </div>

        <div className="analytics-section">
          <div className="analytics-section-title">🕐 Recent Activity</div>
          {data.recent_activity.map((item, i) => (
            <div key={i} className="activity-item">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div className="activity-dot"></div>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#1a1f2e' }}>✓ {item.event_name}</div>
                  <div style={{ fontSize: '12px', color: '#aaa' }}>Seats: {item.seats} · {item.booked_at}</div>
                </div>
              </div>
              <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#5a4fcf', whiteSpace: 'nowrap', marginLeft: '12px' }}>₹{item.total}</div>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}