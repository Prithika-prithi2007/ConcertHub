import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'

const API = 'http://127.0.0.1:5000'

const TYPE = {
  vip:    { bg: '#ffd700', sel: '#b8860b', border: '#b8860b', text: '#1a1f2e', label: '👑 VIP'    },
  elite:  { bg: '#c084fc', sel: '#7c3aed', border: '#7c3aed', text: 'white',   label: '⭐ Elite'  },
  normal: { bg: '#a8d8a8', sel: '#2d6a2d', border: '#2d6a2d', text: '#1a1f2e', label: '🎫 Normal' },
  booked: { bg: '#e0e0e0', sel: '#e0e0e0', border: '#ccc',    text: '#bbb',    label: 'Booked'   },
}

const PROMO_INFO = [
  {
    code: 'VIP30',
    discount: '30% Off VIP seats',
    description: 'Requires 2 or more VIP tickets. Applied only onto VIP ticket costs.',
    color: '#5a4fcf',
  },
  {
    code: 'STUDENT20',
    discount: '20% Off',
    description: 'Requires total basket value of ₹1,500 or higher.',
    color: '#5a4fcf',
  },
  {
    code: 'WELCOME10',
    discount: '10% Off',
    description: 'Exclusively for first-time new accounts.',
    color: '#5a4fcf',
  },
  {
    code: 'FEST25',
    discount: '25% Off Normal/Elite',
    description: 'Requires 5 or more Elite/Normal tickets. VIP costs are excluded.',
    color: '#5a4fcf',
  },
]

export default function EventDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [event, setEvent] = useState(null)
  const [seats, setSeats] = useState([])
  const [ticketCount, setTicketCount] = useState(1)
  const [step, setStep] = useState('info')
  const [selected, setSelected] = useState([])
  const [booking, setBooking] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [promoCode, setPromoCode] = useState('')
  const [promoResult, setPromoResult] = useState(null)
  const [promoLoading, setPromoLoading] = useState(false)

  const user = JSON.parse(localStorage.getItem('user') || 'null')

  useEffect(() => {
    fetch(`${API}/api/events/${id}`).then(r => r.json()).then(setEvent)
    fetch(`${API}/api/events/${id}/seats`).then(r => r.json()).then(setSeats)
  }, [id])

  // Auto-clear promo when seats change
  useEffect(() => {
    setPromoResult(null)
  }, [selected, ticketCount])

  const seatsByRow = seats.reduce((acc, s) => {
    const r = s.seat_label[0]
    if (!acc[r]) acc[r] = []
    acc[r].push(s)
    return acc
  }, {})
  const rows = Object.keys(seatsByRow).sort()
  const maxCols = Math.max(...rows.map(r => seatsByRow[r].length), 0)

  const calcTotal = () => {
    const base = parseInt(event?.price || 0)
    return selected.reduce((sum, label) => {
      const seat = seats.find(s => s.seat_label === label)
      return sum + Math.round(base * (seat?.price_multiplier || 1))
    }, 0)
  }

  const finalTotal = promoResult && !promoResult.error
    ? promoResult.final_amount
    : calcTotal()

  const toggleSeat = (label, isBooked) => {
    if (isBooked) return
    if (selected.includes(label)) {
      setSelected(p => p.filter(s => s !== label))
    } else {
      if (selected.length >= ticketCount) {
        setError(`You can only select ${ticketCount} seat(s)`)
        setTimeout(() => setError(''), 2000)
        return
      }
      setSelected(p => [...p, label])
    }
  }

  const getVipRows = () => {
    return rows.filter(r => {
      const rowSeats = seatsByRow[r]
      return rowSeats && rowSeats[0]?.seat_type === 'vip'
    })
  }

  const applyPromo = async () => {
    if (!promoCode) return
    setPromoLoading(true)
    const vipRows = getVipRows()
    const vipCount = selected.filter(s => vipRows.includes(s[0])).length
    const eliteCount = selected.filter(s => {
      const seat = seats.find(st => st.seat_label === s)
      return seat?.seat_type === 'elite'
    }).length
    const normalCount = selected.filter(s => {
      const seat = seats.find(st => st.seat_label === s)
      return seat?.seat_type === 'normal'
    }).length

    const res = await fetch(`${API}/api/promo/apply`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code: promoCode.toUpperCase(),
        amount: calcTotal(),
        vip_count: vipCount,
        elite_count: eliteCount,
        normal_count: normalCount,
        user_id: user?.id,
      }),
    })
    const data = await res.json()
    setPromoResult(res.ok ? data : { error: data.error })
    setPromoLoading(false)
  }

  const removePromo = () => {
    setPromoCode('')
    setPromoResult(null)
  }

  const confirmBooking = async () => {
    if (selected.length !== ticketCount) { setError(`Select exactly ${ticketCount} seat(s)`); return }
    if (!user) { navigate('/login'); return }
    setLoading(true); setError('')
    try {
      const res = await fetch(`${API}/api/book`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event_id: parseInt(id), seats: selected,
          user_id: user.id, final_total: finalTotal,
        }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error || 'Booking failed'); setLoading(false); return }
      setBooking(data.booking); setStep('success')
    } catch { setError('Could not connect to server') }
    setLoading(false)
  }

  if (!event) return <div style={{ textAlign: 'center', padding: '80px', fontSize: '18px' }}>Loading...</div>

  const base = parseInt(event.price)
  const fillPct = seats.length > 0 ? (seats.filter(s => s.is_booked).length / seats.length) * 100 : 0
  const bookingCode = booking ? `BK${String(booking.id).padStart(4, '0')}` : ''
  const qrData = booking ? JSON.stringify({
    booking_id: bookingCode, event: booking.event_name,
    date: booking.event_date, venue: booking.venue,
    seats: booking.seats, total: `₹${booking.total_price}`, user: user?.name,
  }) : ''

  // ── SUCCESS ──────────────────────────────────────────
  if (step === 'success' && booking) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#eef0f5', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
        <div style={{ width: '100%', maxWidth: '400px', borderRadius: '20px', overflow: 'hidden', boxShadow: '0 12px 48px rgba(0,0,0,0.18)' }}>
          <div style={{ background: 'linear-gradient(135deg,#5a4fcf,#7c3aed)', padding: '22px 24px' }}>
            <div style={{ color: 'white', fontSize: '20px', fontWeight: 'bold' }}>🎵 ConcertHub</div>
            <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: '13px' }}>Booking Confirmed ✅</div>
          </div>
          <div style={{ backgroundColor: 'white', padding: '20px 24px', borderBottom: '2px dashed #e0e0e0', position: 'relative' }}>
            <div style={{ display: 'flex', gap: '12px', marginBottom: '14px' }}>
              <img src={event.image} alt="" style={{ width: '70px', height: '70px', borderRadius: '10px', objectFit: 'cover', objectPosition: 'top' }} onError={e => { e.target.src = 'https://placehold.co/70x70?text=🎵' }} />
              <div>
                <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#1a1f2e' }}>{booking.event_name}</div>
                <div style={{ fontSize: '12px', color: '#aaa' }}>Live Concert</div>
              </div>
            </div>
            <div style={{ position: 'absolute', right: '18px', top: '18px', border: '2px solid #5a4fcf', borderRadius: '6px', padding: '3px 8px', transform: 'rotate(-12deg)', color: '#5a4fcf', fontSize: '10px', fontWeight: 'bold', opacity: 0.8 }}>Paid ✓</div>
            {[['Date', booking.event_date], ['Venue', booking.venue], ['Seats', booking.seats], ['Tickets', `${ticketCount} ticket(s)`], ['Booking ID', `#${bookingCode}`], ['Total', `₹${booking.total_price}`]].map(([l, v]) => (
              <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f5f5f5' }}>
                <span style={{ fontSize: '12px', color: '#aaa', fontWeight: '600', textTransform: 'uppercase' }}>{l}</span>
                <span style={{ fontSize: '14px', fontWeight: 'bold', color: l === 'Total' || l === 'Booking ID' ? '#5a4fcf' : '#1a1f2e' }}>{v}</span>
              </div>
            ))}
          </div>
          <div style={{ backgroundColor: 'white', padding: '20px 24px' }}>
            <div style={{ textAlign: 'center', marginBottom: '12px' }}>
              <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#1a1f2e' }}>Congrats !!! 🎉</div>
              <div style={{ fontSize: '13px', color: '#888' }}>Your ticket has been booked</div>
              <div style={{ fontSize: '12px', color: '#5a4fcf', marginTop: '4px' }}>📧 Email sent to {user?.email}</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', margin: '12px 0' }}>
              <QRCodeSVG value={qrData} size={120} bgColor="#fff" fgColor="#1a1f2e" level="M" includeMargin />
              <div style={{ fontSize: '12px', color: '#aaa', marginTop: '6px', letterSpacing: '2px', fontWeight: 'bold' }}>{bookingCode}</div>
            </div>
            <div style={{ fontSize: '12px', color: '#bbb', textAlign: 'center', marginBottom: '16px' }}>📱 Show at venue entrance</div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => navigate('/')} style={{ flex: 1, padding: '12px', backgroundColor: '#5a4fcf', color: 'white', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: 'bold', cursor: 'pointer' }}>🏠 Home</button>
              <button onClick={() => navigate('/mybookings')} style={{ flex: 1, padding: '12px', backgroundColor: 'white', color: '#5a4fcf', border: '2px solid #5a4fcf', borderRadius: '8px', fontSize: '14px', fontWeight: 'bold', cursor: 'pointer' }}>🎟️ Bookings</button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ── MAIN ─────────────────────────────────────────────
  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f5f5f5', paddingBottom: '120px' }}>
      <img src={event.image} alt={event.name}
        style={{ width: '100%', height: 'clamp(180px,30vw,320px)', objectFit: 'cover', objectPosition: 'top' }}
        onError={e => { e.target.src = 'https://placehold.co/1200x320?text=Concert' }} />

      <div style={{ maxWidth: '960px', margin: '0 auto', padding: 'clamp(16px,4vw,40px) clamp(12px,4vw,20px)' }}>
        <h1 style={{ fontSize: 'clamp(22px,4vw,34px)', fontWeight: 'bold', color: '#1a1f2e', marginBottom: '12px' }}>{event.name}</h1>

        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginBottom: '14px' }}>
          <span style={{ fontSize: 'clamp(12px,2vw,15px)', color: '#555' }}>📍 {event.venue}, {event.location}</span>
          <span style={{ fontSize: 'clamp(12px,2vw,15px)', color: '#555' }}>📅 {event.date}</span>
          <span style={{ fontSize: 'clamp(12px,2vw,15px)', color: '#555' }}>💺 {event.available_seats} seats left</span>
        </div>

        {fillPct >= 50 && (
          <div style={{ backgroundColor: '#fff3cd', border: '1px solid #ffc107', borderRadius: '8px', padding: '10px 14px', marginBottom: '14px', fontSize: '14px', color: '#856404', fontWeight: 'bold' }}>
            🔥 Fast Filling! Only {event.available_seats} seats left!
          </div>
        )}

        <p style={{ fontSize: 'clamp(13px,2vw,15px)', color: '#666', lineHeight: 1.7, marginBottom: '20px' }}>{event.description}</p>

        {/* Price tiers */}
        <div style={{ marginBottom: '24px' }}>
          <div style={{ fontSize: '13px', color: '#888', fontWeight: 'bold', marginBottom: '10px', letterSpacing: '1px' }}>TICKET PRICES</div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {[
              { label: '👑 VIP', color: '#ffd700', border: '#b8860b', type: 'vip' },
              { label: '⭐ Elite', color: '#c084fc', border: '#7c3aed', type: 'elite' },
              { label: '🎫 Normal', color: '#a8d8a8', border: '#2d6a2d', type: 'normal' },
            ].map(t => {
              const typeSeats = seats.filter(s => s.seat_type === t.type)
              const minMult = typeSeats.length > 0 ? Math.min(...typeSeats.map(s => s.price_multiplier)) : 1
              return (
                <div key={t.label} style={{ padding: '8px 16px', borderRadius: '20px', fontSize: '13px', fontWeight: 'bold', backgroundColor: t.color, border: `2px solid ${t.border}`, color: '#1a1f2e' }}>
                  {t.label} — from ₹{Math.round(base * minMult)}
                </div>
              )
            })}
          </div>
        </div>

        {error && <div style={{ backgroundColor: '#ffe5e5', color: '#cc0000', padding: '12px', borderRadius: '8px', marginBottom: '16px', fontSize: '14px' }}>{error}</div>}

        {/* Step 1 */}
        {step === 'info' && (
          <button onClick={() => { if (!user) { navigate('/login'); return } setStep('count') }}
            style={{ padding: '14px 40px', backgroundColor: '#5a4fcf', color: 'white', border: 'none', borderRadius: '10px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', width: '100%', maxWidth: '300px' }}>
            🎟️ Book Tickets
          </button>
        )}

        {/* Step 2 */}
        {step === 'count' && (
          <div style={{ backgroundColor: 'white', borderRadius: '16px', padding: '24px', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', maxWidth: '360px' }}>
            <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#1a1f2e', marginBottom: '16px' }}>How many tickets?</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '10px' }}>
              <button onClick={() => setTicketCount(t => Math.max(1, t - 1))} style={{ width: '40px', height: '40px', borderRadius: '50%', border: '2px solid #5a4fcf', backgroundColor: 'white', color: '#5a4fcf', fontSize: '22px', cursor: 'pointer', fontWeight: 'bold' }}>−</button>
              <span style={{ fontSize: '30px', fontWeight: 'bold', color: '#1a1f2e', minWidth: '40px', textAlign: 'center' }}>{ticketCount}</span>
              <button onClick={() => setTicketCount(t => Math.min(Math.min(event.available_seats, 10), t + 1))} style={{ width: '40px', height: '40px', borderRadius: '50%', border: '2px solid #5a4fcf', backgroundColor: 'white', color: '#5a4fcf', fontSize: '22px', cursor: 'pointer', fontWeight: 'bold' }}>+</button>
            </div>
            <div style={{ fontSize: '12px', color: '#e67e00', fontWeight: 'bold', marginBottom: '12px' }}>⚠️ Max 10 seats per booking</div>
            <div style={{ fontSize: '14px', color: '#5a4fcf', fontWeight: 'bold', marginBottom: '16px' }}>Estimated from ₹{base * ticketCount}</div>
            <button onClick={() => { setSelected([]); setStep('seats') }}
              style={{ width: '100%', padding: '13px', backgroundColor: '#5a4fcf', color: 'white', border: 'none', borderRadius: '10px', fontSize: '15px', fontWeight: 'bold', cursor: 'pointer' }}>
              Select Seats →
            </button>
          </div>
        )}

        {/* Step 3 — Seat Map */}
        {step === 'seats' && (
          <div style={{ backgroundColor: 'white', borderRadius: '16px', padding: 'clamp(14px,4vw,28px)', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
            <h2 style={{ fontSize: 'clamp(16px,3vw,20px)', fontWeight: 'bold', color: '#1a1f2e', marginBottom: '4px' }}>Select Your Seats</h2>
            <p style={{ color: '#888', marginBottom: '16px', fontSize: '13px' }}>
              Select <strong>{ticketCount}</strong> seat(s) — {selected.length}/{ticketCount} selected
            </p>

            {/* Legend */}
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '16px' }}>
              {Object.entries(TYPE).map(([type, cfg]) => (
                <div key={type} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#555' }}>
                  <div style={{ width: '18px', height: '18px', borderRadius: '4px', backgroundColor: cfg.bg, border: `2px solid ${cfg.border}` }}></div>
                  {cfg.label}
                </div>
              ))}
            </div>

            {/* Stage */}
            <div style={{ textAlign: 'center', backgroundColor: '#1a1f2e', color: 'white', padding: '10px', borderRadius: '8px', marginBottom: '20px', fontSize: '13px', letterSpacing: '4px' }}>
              🎤 S T A G E
            </div>

            {/* Fan-shaped seat map */}
            <div style={{ overflowX: 'auto', paddingBottom: '8px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 'fit-content', alignItems: 'center' }}>
                {rows.map(row => {
                  const rowSeats = seatsByRow[row]
                  const seatType = rowSeats[0]?.seat_type || 'normal'
                  const cfg = TYPE[seatType]
                  const pad = Math.floor((maxCols - rowSeats.length) / 2)
                  return (
                    <div key={row} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <span style={{ width: '22px', fontSize: '11px', fontWeight: 'bold', color: '#888', textAlign: 'center', flexShrink: 0 }}>{row}</span>
                      {Array.from({ length: pad }).map((_, i) => (
                        <div key={`pl${i}`} style={{ width: 'clamp(24px,4vw,32px)', height: 'clamp(24px,4vw,32px)', flexShrink: 0 }} />
                      ))}
                      {rowSeats.map(seat => {
                        const isSel = selected.includes(seat.seat_label)
                        const isBkd = seat.is_booked
                        const sc = isBkd ? TYPE.booked : TYPE[seat.seat_type] || TYPE.normal
                        return (
                          <button key={seat.seat_label}
                            onClick={() => toggleSeat(seat.seat_label, isBkd)}
                            title={isBkd ? 'Already booked' : `${seat.seat_label} — ${seat.seat_type.toUpperCase()} — ₹${Math.round(base * seat.price_multiplier)}`}
                            style={{ width: 'clamp(24px,4vw,32px)', height: 'clamp(24px,4vw,32px)', borderRadius: '5px', border: `2px solid ${isSel ? sc.border : 'transparent'}`, backgroundColor: isSel ? sc.sel : sc.bg, color: isSel ? 'white' : isBkd ? '#bbb' : sc.text, cursor: isBkd ? 'not-allowed' : 'pointer', fontSize: 'clamp(7px,1.5vw,10px)', fontWeight: 'bold', transition: 'all 0.15s', transform: isSel ? 'scale(1.1)' : 'scale(1)', outline: 'none', flexShrink: 0 }}>
                            {seat.seat_label}
                          </button>
                        )
                      })}
                      {Array.from({ length: pad }).map((_, i) => (
                        <div key={`pr${i}`} style={{ width: 'clamp(24px,4vw,32px)', height: 'clamp(24px,4vw,32px)', flexShrink: 0 }} />
                      ))}
                      <span style={{ fontSize: '10px', fontWeight: 'bold', color: cfg.border, marginLeft: '6px', minWidth: '50px', flexShrink: 0 }}>{cfg.label}</span>
                    </div>
                  )
                })}
              </div>
            </div>

            {selected.length > 0 && (
              <div style={{ backgroundColor: '#f0eeff', borderRadius: '8px', padding: '10px 14px', fontSize: '13px', color: '#5a4fcf', marginTop: '12px' }}>
                <strong>Selected:</strong> {selected.join(', ')} &nbsp;|&nbsp; <strong>Subtotal: ₹{calcTotal()}</strong>
              </div>
            )}

            {/* ── Promo Code Section ── */}
            {selected.length === ticketCount && (
              <div style={{ marginTop: '20px', borderTop: '1px solid #eee', paddingTop: '20px' }}>
                <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#1a1f2e', marginBottom: '14px' }}>
                  🏷️ Have a Promo Code?
                </div>

                {/* Input row */}
                <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                  <input
                    style={{ flex: 1, padding: '12px 14px', border: '1.5px solid #ddd', borderRadius: '8px', fontSize: '15px', outline: 'none', textTransform: 'uppercase', letterSpacing: '1px' }}
                    placeholder="Enter promo code"
                    value={promoCode}
                    onChange={e => { setPromoCode(e.target.value); setPromoResult(null) }}
                  />
                  {promoResult && !promoResult.error ? (
                    <button onClick={removePromo}
                      style={{ padding: '12px 18px', backgroundColor: '#cc0000', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', fontSize: '13px', whiteSpace: 'nowrap' }}>
                      Remove Code
                    </button>
                  ) : (
                    <button onClick={applyPromo}
                      style={{ padding: '12px 18px', backgroundColor: '#5a4fcf', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', fontSize: '13px' }}>
                      {promoLoading ? '...' : 'Apply'}
                    </button>
                  )}
                </div>

                {/* Success result */}
                {promoResult && !promoResult.error && (
                  <div style={{ backgroundColor: '#e8f8e8', border: '1px solid #4caf50', borderRadius: '8px', padding: '12px 16px', marginBottom: '12px' }}>
                    <div style={{ color: '#2e7d32', fontWeight: 'bold', marginBottom: '4px', fontSize: '14px' }}>
                      ✅ Applied! {promoResult.message}
                    </div>
                    <div style={{ color: '#1a1f2e', fontWeight: 'bold', fontSize: '14px' }}>
                      Subtotal: ₹{calcTotal()} | Discount: -₹{promoResult.discount} | Final Amount: ₹{promoResult.final_amount}
                    </div>
                  </div>
                )}

                {/* Error result */}
                {promoResult?.error && (
                  <div style={{ backgroundColor: '#ffe5e5', border: '1px solid #f44336', borderRadius: '8px', padding: '10px 14px', marginBottom: '12px', fontSize: '13px', color: '#cc0000' }}>
                    ❌ {promoResult.error}
                  </div>
                )}

                {/* Available promo codes with descriptions */}
                <div style={{ backgroundColor: '#fafafa', borderRadius: '10px', padding: '16px', border: '1px solid #eee' }}>
                  <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#888', letterSpacing: '1px', marginBottom: '12px' }}>
                    AVAILABLE PROMO CODES & TERMS:
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '10px' }}>
                    {PROMO_INFO.map(p => (
                      <div key={p.code}
                        onClick={() => { setPromoCode(p.code); setPromoResult(null) }}
                        style={{ borderLeft: `4px solid ${p.color}`, paddingLeft: '12px', cursor: 'pointer', padding: '8px 12px', borderRadius: '0 6px 6px 0', backgroundColor: 'white' }}>
                        <div style={{ fontSize: '14px', fontWeight: 'bold', color: p.color }}>
                          {p.code} <span style={{ color: '#1a1f2e' }}>({p.discount})</span>
                        </div>
                        <div style={{ fontSize: '12px', color: '#666', marginTop: '2px', lineHeight: 1.4 }}>
                          {p.description}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div style={{ fontSize: '11px', color: '#aaa', marginTop: '12px' }}>
                    * Note: Maximum of one promo code can be activated per checkout instance.
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Confirm bar */}
      {step === 'seats' && (
        <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, backgroundColor: '#1a1f2e', padding: 'clamp(10px,2vw,16px) clamp(16px,4vw,40px)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 200, boxShadow: '0 -4px 20px rgba(0,0,0,0.3)' }}>
          <div>
            <div style={{ fontSize: '12px', color: '#aaa' }}>
              {selected.length}/{ticketCount} selected{selected.length > 0 && `: ${selected.join(', ')}`}
            </div>
            <div style={{ fontSize: 'clamp(16px,3vw,22px)', fontWeight: 'bold', color: '#f5a623' }}>
              Total: ₹{finalTotal}
              {promoResult && !promoResult.error && (
                <span style={{ fontSize: '13px', color: '#4caf50', marginLeft: '8px' }}>
                  (Saved ₹{promoResult.discount})
                </span>
              )}
            </div>
          </div>
          <button onClick={confirmBooking} disabled={selected.length !== ticketCount || loading}
            style={{ padding: 'clamp(10px,2vw,13px) clamp(16px,3vw,32px)', backgroundColor: selected.length === ticketCount && !loading ? '#f5a623' : '#555', color: selected.length === ticketCount && !loading ? '#1a1f2e' : '#999', border: 'none', borderRadius: '8px', fontSize: 'clamp(13px,2vw,15px)', fontWeight: 'bold', cursor: selected.length === ticketCount && !loading ? 'pointer' : 'not-allowed' }}>
            {loading ? 'Booking...' : 'Confirm Booking ✓'}
          </button>
        </div>
      )}
    </div>
  )
}