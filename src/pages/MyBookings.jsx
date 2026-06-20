import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

const API = 'http://127.0.0.1:5000'

const SEAT_TYPE_MAP = {
  A: 'VIP Row', B: 'VIP Row', C: 'Elite Row',
  D: 'Normal Row', E: 'Normal Row', F: 'Normal Row',
  G: 'Normal Row', H: 'Normal Row', I: 'Normal Row', J: 'Normal Row',
}
const SEAT_EMOJI = { 'VIP Row': '👑', 'Elite Row': '⭐', 'Normal Row': '🎫' }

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

  const openWizard = (b) => { setCancelModal(b); setSeatsToCancel([]); setVerified(false) }
  const closeWizard = () => { setCancelModal(null); setSeatsToCancel([]); setVerified(false) }

  const toggleSeat = (s) => {
    setSeatsToCancel(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s])
    setVerified(false)
  }

  const confirmCancel = async () => {
    if (!verified || seatsToCancel.length === 0) return
    setCancelling(true)
    try {
      const res = await fetch(`${API}/api/bookings/${cancelModal.id}/cancel`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: user.id, seats: seatsToCancel }),
      })
      if (res.ok) { fetchBookings(); closeWizard() }
    } catch (e) { console.error(e) }
    setCancelling(false)
  }

  const getSeatInfo = (label) => {
    const row = label.trim()[0].toUpperCase()
    const rowType = SEAT_TYPE_MAP[row] || 'Normal Row'
    return { rowType, emoji: SEAT_EMOJI[rowType] || '🎫' }
  }

  if (loading) return <div style={{ textAlign: 'center', padding: '80px', fontSize: '18px', color: '#888' }}>Loading...</div>

  return (
    <>
      <style>{`
        .bookings-page {
          min-height: 100vh;
          background-color: #f5f5f5;
          padding: 40px 60px;
        }
        .bookings-title {
          font-size: 32px;
          font-weight: bold;
          color: #1a1f2e;
          margin-bottom: 6px;
        }
        .bookings-sub {
          color: #888;
          margin-bottom: 28px;
          font-size: 14px;
        }
        .booking-card {
          background-color: white;
          border-radius: 16px;
          margin-bottom: 16px;
          box-shadow: 0 2px 12px rgba(0,0,0,0.08);
          overflow: hidden;
        }
        .booking-card-top {
          display: flex;
          align-items: stretch;
        }
        .booking-img-box {
          width: 130px;
          flex-shrink: 0;
        }
        .booking-img {
          width: 100%;
          height: 100%;
          min-height: 110px;
          object-fit: cover;
          object-position: top;
          display: block;
        }
        .booking-info {
          flex: 1;
          padding: 20px;
          min-width: 0;
        }
        .booking-name {
          font-size: 18px;
          font-weight: bold;
          color: #1a1f2e;
          margin-bottom: 6px;
        }
        .booking-detail {
          font-size: 13px;
          color: #666;
          margin-bottom: 3px;
        }
        .booking-id-chip {
          font-size: 12px;
          color: #5a4fcf;
          font-weight: bold;
          background-color: #f0eeff;
          padding: 3px 8px;
          border-radius: 6px;
          display: inline-block;
          margin-top: 4px;
        }
        .booking-right {
          padding: 20px;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          justify-content: space-between;
          border-left: 1px solid #f0f0f0;
          min-width: 130px;
        }
        .booking-price-label {
          font-size: 11px;
          color: #aaa;
          margin-bottom: 4px;
        }
        .booking-price {
          font-size: 24px;
          font-weight: bold;
          color: #5a4fcf;
        }
        .cancel-btn {
          background-color: white;
          color: #cc0000;
          border: 1.5px solid #cc0000;
          padding: 7px 14px;
          border-radius: 8px;
          cursor: pointer;
          font-size: 12px;
          font-weight: bold;
          margin-top: 8px;
          transition: background-color 0.2s;
        }
        .cancel-btn:hover { background-color: #ffe5e5; }
        .booking-seats-bar {
          background-color: #fafafa;
          padding: 10px 20px;
          border-top: 1px solid #f0f0f0;
          display: flex;
          align-items: center;
          gap: 6px;
          flex-wrap: wrap;
        }
        .seat-chip {
          background-color: #eee;
          border-radius: 6px;
          padding: 3px 8px;
          font-size: 12px;
          font-weight: bold;
          color: #444;
        }

        /* Cancellation Modal */
        .modal-overlay {
          position: fixed;
          inset: 0;
          background-color: rgba(0,0,0,0.65);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 300;
          padding: 20px;
        }
        .cancel-modal {
          background-color: #1e2130;
          border-radius: 16px;
          padding: 28px;
          width: 100%;
          max-width: 420px;
          color: white;
          max-height: 90vh;
          overflow-y: auto;
        }
        .cancel-modal-title {
          font-size: 22px;
          font-weight: bold;
          margin-bottom: 6px;
        }
        .cancel-modal-sub {
          color: #aaa;
          font-size: 13px;
          margin-bottom: 20px;
        }
        .seat-cancel-item {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 14px 16px;
          border-radius: 10px;
          cursor: pointer;
          margin-bottom: 8px;
          transition: all 0.15s;
          border: 1.5px solid transparent;
        }
        .seat-cancel-checkbox {
          width: 22px;
          height: 22px;
          border-radius: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 14px;
          color: white;
          flex-shrink: 0;
          transition: all 0.15s;
        }
        .verify-box {
          background-color: #2a2010;
          border: 1px solid #f5a623;
          border-radius: 10px;
          padding: 14px 16px;
          margin-bottom: 16px;
        }
        .verify-title {
          font-size: 13px;
          font-weight: bold;
          color: #f5a623;
          margin-bottom: 8px;
        }
        .verify-text {
          font-size: 13px;
          color: #ddd;
          margin-bottom: 12px;
          line-height: 1.5;
        }
        .verify-check {
          display: flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
        }
        .verify-checkbox {
          width: 20px;
          height: 20px;
          border-radius: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 13px;
          color: #1a1f2e;
          flex-shrink: 0;
          transition: all 0.15s;
        }
        .modal-btns {
          display: flex;
          gap: 12px;
          margin-top: 4px;
        }
        .modal-back-btn {
          flex: 1;
          padding: 13px;
          background-color: #2a2f45;
          color: white;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-size: 14px;
          font-weight: bold;
          transition: opacity 0.2s;
        }
        .modal-back-btn:hover { opacity: 0.85; }
        .modal-confirm-btn {
          flex: 1;
          padding: 13px;
          color: white;
          border: none;
          border-radius: 8px;
          font-size: 14px;
          font-weight: bold;
          transition: opacity 0.2s;
        }

        @media (max-width: 1024px) {
          .bookings-page { padding: 30px 30px; }
          .bookings-title { font-size: 26px; }
        }
        @media (max-width: 768px) {
          .bookings-page { padding: 20px 16px; }
          .bookings-title { font-size: 22px; }
          .booking-img-box { width: 90px; }
          .booking-name { font-size: 15px; }
          .booking-price { font-size: 20px; }
          .booking-right { min-width: 100px; padding: 14px 12px; }
        }
        @media (max-width: 480px) {
          .booking-card-top { flex-direction: column; }
          .booking-img-box { width: 100%; }
          .booking-img { height: 160px; min-height: unset; }
          .booking-right {
            border-left: none;
            border-top: 1px solid #f0f0f0;
            flex-direction: row;
            align-items: center;
            padding: 12px 16px;
            min-width: unset;
          }
        }
      `}</style>

      <div className="bookings-page">
        <h1 className="bookings-title">🎟️ My Bookings</h1>
        <p className="bookings-sub">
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
            <div key={b.id} className="booking-card">
              <div className="booking-card-top">
                <div className="booking-img-box">
                  <img src={b.event_image} alt="" className="booking-img"
                    onError={e => { e.target.src = 'https://placehold.co/130x110?text=🎵' }} />
                </div>
                <div className="booking-info">
                  <div className="booking-name">{b.event_name}</div>
                  <span style={{ display: 'inline-block', padding: '3px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 'bold', marginBottom: '8px', backgroundColor: b.status === 'confirmed' ? '#e5ffe9' : '#ffe5e5', color: b.status === 'confirmed' ? '#007a1f' : '#cc0000', textTransform: 'uppercase' }}>
                    {b.status}
                  </span>
                  <div className="booking-detail">📅 {b.event_date}</div>
                  <div className="booking-detail">📍 {b.venue}</div>
                  <div className="booking-detail">🕐 {b.booked_at}</div>
                  <div className="booking-id-chip">{code}</div>
                </div>
                <div className="booking-right">
                  <div>
                    <div className="booking-price-label">Total Paid</div>
                    <div className="booking-price">₹{b.total_price}</div>
                  </div>
                  {b.status === 'confirmed' && (
                    <button className="cancel-btn" onClick={() => openWizard(b)}>Cancel</button>
                  )}
                  {b.status === 'cancelled' && (
                    <div style={{ fontSize: '12px', color: '#cc0000', fontWeight: 'bold', marginTop: '8px' }}>Cancelled</div>
                  )}
                </div>
              </div>
              <div className="booking-seats-bar">
                <span style={{ fontSize: '12px', color: '#888' }}>Seats:</span>
                {seatList.map(s => (
                  <span key={s} className="seat-chip">{s.trim()}</span>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      {/* Cancellation Wizard */}
      {cancelModal && (
        <div className="modal-overlay">
          <div className="cancel-modal">
            <h2 className="cancel-modal-title">Ticket Cancellation Wizard</h2>
            <p className="cancel-modal-sub">Select individual seats to remove them from your booking.</p>

            <div style={{ maxHeight: '220px', overflowY: 'auto', marginBottom: '14px' }}>
              {cancelModal.seats.split(',').map(seat => {
                const s = seat.trim()
                const { rowType, emoji } = getSeatInfo(s)
                const checked = seatsToCancel.includes(s)
                return (
                  <div key={s} className="seat-cancel-item"
                    onClick={() => toggleSeat(s)}
                    style={{ backgroundColor: checked ? '#3d1f1f' : '#2a2f45', borderColor: checked ? '#cc0000' : 'transparent' }}>
                    <div className="seat-cancel-checkbox"
                      style={{ backgroundColor: checked ? '#cc0000' : 'transparent', border: checked ? '2px solid #cc0000' : '2px solid #666' }}>
                      {checked && '✓'}
                    </div>
                    <div>
                      <div style={{ fontWeight: 'bold', fontSize: '15px' }}>Seat {s}</div>
                      <div style={{ fontSize: '12px', color: '#aaa' }}>({emoji} {rowType})</div>
                    </div>
                  </div>
                )
              })}
            </div>

            {seatsToCancel.length > 0 && (
              <div className="verify-box">
                <div className="verify-title">⚠️ Double-Check Verification Required:</div>
                <div className="verify-text">
                  You are opting to completely release <strong>**{seatsToCancel.length} ticket(s)**</strong> ({seatsToCancel.join(', ')}).{' '}
                  Your card total will adjust automatically.
                </div>
                <div className="verify-check" onClick={() => setVerified(!verified)}>
                  <div className="verify-checkbox"
                    style={{ backgroundColor: verified ? '#f5a623' : 'transparent', border: verified ? '2px solid #f5a623' : '2px solid #666' }}>
                    {verified && '✓'}
                  </div>
                  <span style={{ fontSize: '13px', color: '#ddd', fontWeight: 'bold' }}>Verify this refund action</span>
                </div>
              </div>
            )}

            <div className="modal-btns">
              <button className="modal-back-btn" onClick={closeWizard}>Go Back</button>
              <button className="modal-confirm-btn"
                onClick={confirmCancel}
                disabled={seatsToCancel.length === 0 || !verified || cancelling}
                style={{ backgroundColor: seatsToCancel.length > 0 && verified && !cancelling ? '#cc0000' : '#555', cursor: seatsToCancel.length > 0 && verified && !cancelling ? 'pointer' : 'not-allowed' }}>
                {cancelling ? 'Updating...' : `Cancel ${seatsToCancel.length > 0 ? `(${seatsToCancel.length})` : ''}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}