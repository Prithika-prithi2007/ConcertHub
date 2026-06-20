import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

const API = 'http://127.0.0.1:5000'

const SEAT_TYPE_MAP = {
  A: 'VIP Row', B: 'VIP Row',
  C: 'Elite Row',
  D: 'Normal Row', E: 'Normal Row',
  F: 'Normal Row', G: 'Normal Row',
  H: 'Normal Row', I: 'Normal Row', J: 'Normal Row',
}

const SEAT_EMOJI = {
  'VIP Row': '👑',
  'Elite Row': '⭐',
  'Normal Row': '🎫',
}

export default function MyBookings() {
  const navigate = useNavigate()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [cancelModal, setCancelModal] = useState(null)
  const [seatsToCancel, setSeatsToCancel] = useState([])
  const [verified, setVerified] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  useEffect(() => {
    if (!user) { navigate('/login'); return }
    fetchBookings()
  }, [])

  const fetchBookings = () => {
    fetch(`${API}/api/mybookings?user_id=${user.id}`)
      .then(r => r.json())
      .then(data => { if (Array.isArray(data)) setBookings(data); setLoading(false) })
      .catch(() => setLoading(false))
  }

  const openCancelWizard = (booking) => {
    setCancelModal(booking)
    setSeatsToCancel([])
    setVerified(false)
  }

  const closeCancelWizard = () => {
    setCancelModal(null)
    setSeatsToCancel([])
    setVerified(false)
  }

  const toggleSeatCancel = (seat) => {
    setSeatsToCancel(prev =>
      prev.includes(seat) ? prev.filter(s => s !== seat) : [...prev, seat]
    )
    setVerified(false)
  }

  const confirmCancel = async () => {
    if (!verified || seatsToCancel.length === 0) return
    setCancelling(true)
    try {
      const res = await fetch(`${API}/api/bookings/${cancelModal.id}/cancel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: user.id, seats: seatsToCancel }),
      })
      const data = await res.json()
      if (res.ok) {
        fetchBookings()
        closeCancelWizard()
      }
    } catch (e) {
      console.error(e)
    }
    setCancelling(false)
  }

  const getSeatInfo = (seatLabel) => {
    const row = seatLabel.trim()[0].toUpperCase()
    const rowType = SEAT_TYPE_MAP[row] || 'Normal Row'
    const emoji = SEAT_EMOJI[rowType] || '🎫'
    return { rowType, emoji }
  }

  if (loading) return <div style={{ textAlign: 'center', padding: '80px', fontSize: '18px', color: '#888' }}>Loading...</div>

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f5f5f5', padding: 'clamp(24px,4vw,40px) clamp(16px,5vw,60px)' }}>
      <h1 style={{ fontSize: 'clamp(24px,4vw,32px)', fontWeight: 'bold', color: '#1a1f2e', marginBottom: '6px' }}>🎟️ My Bookings</h1>
      <p style={{ color: '#888', marginBottom: '28px', fontSize: '14px' }}>
        {bookings.filter(b => b.status === 'confirmed').length} active booking(s)
      </p>

      {bookings.length === 0 && (
        <div style={{ textAlign: 'center', padding: '60px', backgroundColor: 'white', borderRadius: '16px', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}>
          <div style={{ fontSize: '50px', marginBottom: '12px' }}>🎵</div>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#1a1f2e', marginBottom: '8px' }}>No bookings yet!</div>
          <button onClick={() => navigate('/events')} style={{ marginTop: '12px', padding: '12px 28px', backgroundColor: '#5a4fcf', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '15px', fontWeight: 'bold' }}>
            Browse Events
          </button>
        </div>
      )}

      {bookings.map(b => {
        const seatList = b.seats ? b.seats.split(',') : []
        const code = `#BK${String(b.id).padStart(4, '0')}`
        return (
          <div key={b.id} style={{ backgroundColor: 'white', borderRadius: '16px', marginBottom: '16px', boxShadow: '0 2px 12px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'stretch' }}>
              <div style={{ width: 'clamp(90px,18vw,130px)', flexShrink: 0 }}>
                <img src={b.event_image} alt="" style={{ width: '100%', height: '100%', minHeight: '110px', objectFit: 'cover', objectPosition: 'top', display: 'block' }}
                  onError={e => { e.target.src = 'https://placehold.co/130x110?text=🎵' }} />
              </div>
              <div style={{ flex: 1, padding: 'clamp(12px,2vw,20px)', minWidth: '160px' }}>
                <div style={{ fontSize: 'clamp(14px,2.5vw,18px)', fontWeight: 'bold', color: '#1a1f2e', marginBottom: '6px' }}>{b.event_name}</div>
                <span style={{ display: 'inline-block', padding: '3px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 'bold', marginBottom: '8px', backgroundColor: b.status === 'confirmed' ? '#e5ffe9' : '#ffe5e5', color: b.status === 'confirmed' ? '#007a1f' : '#cc0000', textTransform: 'uppercase' }}>
                  {b.status}
                </span>
                <div style={{ fontSize: '13px', color: '#666', marginBottom: '3px' }}>📅 {b.event_date}</div>
                <div style={{ fontSize: '13px', color: '#666', marginBottom: '3px' }}>📍 {b.venue}</div>
                <div style={{ fontSize: '13px', color: '#666', marginBottom: '3px' }}>🕐 {b.booked_at}</div>
                <div style={{ fontSize: '12px', color: '#5a4fcf', fontWeight: 'bold', backgroundColor: '#f0eeff', padding: '3px 8px', borderRadius: '6px', display: 'inline-block', marginTop: '4px' }}>{code}</div>
              </div>
              <div style={{ padding: 'clamp(12px,2vw,20px)', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'space-between', borderLeft: '1px solid #f0f0f0', minWidth: '120px' }}>
                <div>
                  <div style={{ fontSize: '11px', color: '#aaa', marginBottom: '4px' }}>Total Paid</div>
                  <div style={{ fontSize: 'clamp(18px,3vw,24px)', fontWeight: 'bold', color: '#5a4fcf' }}>₹{b.total_price}</div>
                </div>
                {b.status === 'confirmed' && (
                  <button onClick={() => openCancelWizard(b)}
                    style={{ backgroundColor: 'white', color: '#cc0000', border: '1.5px solid #cc0000', padding: '7px 14px', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold', marginTop: '8px' }}>
                    Cancel
                  </button>
                )}
                {b.status === 'cancelled' && (
                  <div style={{ fontSize: '12px', color: '#cc0000', fontWeight: 'bold', marginTop: '8px' }}>Cancelled</div>
                )}
              </div>
            </div>
            <div style={{ backgroundColor: '#fafafa', padding: 'clamp(8px,2vw,12px) clamp(12px,3vw,20px)', borderTop: '1px solid #f0f0f0', display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '12px', color: '#888' }}>Seats:</span>
              {seatList.map(s => (
                <span key={s} style={{ backgroundColor: '#eee', borderRadius: '6px', padding: '3px 8px', fontSize: '12px', fontWeight: 'bold', color: '#444' }}>{s.trim()}</span>
              ))}
            </div>
          </div>
        )
      })}

      {/* ── Cancellation Wizard Modal ── */}
      {cancelModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 300, padding: '20px' }}>
          <div style={{ backgroundColor: '#1e2130', borderRadius: '16px', padding: '28px', width: '100%', maxWidth: '420px', color: 'white', maxHeight: '90vh', overflowY: 'auto' }}>

            <h2 style={{ fontSize: '22px', fontWeight: 'bold', marginBottom: '6px' }}>Ticket Cancellation Wizard</h2>
            <p style={{ color: '#aaa', fontSize: '13px', marginBottom: '20px' }}>
              Select individual seats to remove them from your booking.
            </p>

            {/* Seat checkboxes */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px', maxHeight: '220px', overflowY: 'auto' }}>
              {cancelModal.seats.split(',').map(seat => {
                const s = seat.trim()
                const { rowType, emoji } = getSeatInfo(s)
                const isChecked = seatsToCancel.includes(s)
                return (
                  <div key={s}
                    onClick={() => toggleSeatCancel(s)}
                    style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '14px 16px', borderRadius: '10px', backgroundColor: isChecked ? '#3d1f1f' : '#2a2f45', cursor: 'pointer', border: isChecked ? '1.5px solid #cc0000' : '1.5px solid transparent', transition: 'all 0.15s' }}>
                    <div style={{ width: '22px', height: '22px', borderRadius: '4px', backgroundColor: isChecked ? '#cc0000' : 'transparent', border: isChecked ? '2px solid #cc0000' : '2px solid #666', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', color: 'white', flexShrink: 0 }}>
                      {isChecked && '✓'}
                    </div>
                    <div>
                      <div style={{ fontWeight: 'bold', fontSize: '15px' }}>Seat {s}</div>
                      <div style={{ fontSize: '12px', color: '#aaa' }}>({emoji} {rowType})</div>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Verification box */}
            {seatsToCancel.length > 0 && (
              <div style={{ backgroundColor: '#2a2010', border: '1px solid #f5a623', borderRadius: '10px', padding: '14px 16px', marginBottom: '16px' }}>
                <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#f5a623', marginBottom: '6px' }}>
                  ⚠️ Double-Check Verification Required:
                </div>
                <div style={{ fontSize: '13px', color: '#ddd', marginBottom: '12px', lineHeight: 1.5 }}>
                  You are opting to completely release <strong>**{seatsToCancel.length} ticket(s)**</strong> ({seatsToCancel.join(', ')}).{' '}
                  Your card total will adjust automatically.
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }} onClick={() => setVerified(!verified)}>
                  <div style={{ width: '20px', height: '20px', borderRadius: '4px', backgroundColor: verified ? '#f5a623' : 'transparent', border: verified ? '2px solid #f5a623' : '2px solid #666', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', color: '#1a1f2e', flexShrink: 0 }}>
                    {verified && '✓'}
                  </div>
                  <span style={{ fontSize: '13px', color: '#ddd', fontWeight: 'bold' }}>Verify this refund action</span>
                </div>
              </div>
            )}

            {/* Buttons */}
            <div style={{ display: 'flex', gap: '12px' }}>
              <button onClick={closeCancelWizard}
                style={{ flex: 1, padding: '13px', backgroundColor: '#2a2f45', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: 'bold' }}>
                Go Back
              </button>
              <button onClick={confirmCancel}
                disabled={seatsToCancel.length === 0 || !verified || cancelling}
                style={{ flex: 1, padding: '13px', backgroundColor: seatsToCancel.length > 0 && verified && !cancelling ? '#cc0000' : '#555', color: 'white', border: 'none', borderRadius: '8px', cursor: seatsToCancel.length > 0 && verified && !cancelling ? 'pointer' : 'not-allowed', fontSize: '14px', fontWeight: 'bold' }}>
                {cancelling ? 'Updating...' : `Cancel ${seatsToCancel.length > 0 ? `(${seatsToCancel.length})` : ''}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}