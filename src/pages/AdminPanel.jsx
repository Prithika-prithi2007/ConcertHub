import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

const API = 'http://127.0.0.1:5000'
const empty = { name: '', description: '', venue_id: '1', date: '', price: '', image: '', category: 'upcoming', available_seats: '50' }

export default function AdminPanel() {
  const navigate = useNavigate()
  const [events, setEvents] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [editEvent, setEditEvent] = useState(null)
  const [form, setForm] = useState(empty)
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  useEffect(() => {
    if (!user || !user.is_admin) { navigate('/'); return }
    fetchEvents()
  }, [])

  const fetchEvents = () => {
    fetch(`${API}/api/admin/events?user_id=${user.id}`).then(r => r.json()).then(d => { if (Array.isArray(d)) setEvents(d) })
  }

  const openAdd = () => { setEditEvent(null); setForm(empty); setShowModal(true) }
  const openEdit = (e) => {
    setEditEvent(e)
    setForm({ name: e.name, description: e.description || '', venue_id: '1', date: e.date, price: e.price, image: e.image, category: e.category, available_seats: String(e.available_seats) })
    setShowModal(true)
  }

  const save = async () => {
    const url = editEvent ? `${API}/api/admin/events/${editEvent.id}` : `${API}/api/admin/events`
    const method = editEvent ? 'PUT' : 'POST'
    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, user_id: user.id, venue_id: parseInt(form.venue_id), available_seats: parseInt(form.available_seats) }) })
    if (res.ok) { setShowModal(false); fetchEvents() }
  }

  const del = async (id) => {
    if (!window.confirm('Delete this event?')) return
    await fetch(`${API}/api/admin/events/${id}`, { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ user_id: user.id }) })
    fetchEvents()
  }

  const inputStyle = { width: '100%', padding: '10px 12px', border: '1.5px solid #ddd', borderRadius: '8px', fontSize: '14px', marginBottom: '14px', boxSizing: 'border-box', outline: 'none' }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f5f5f5', padding: 'clamp(24px,4vw,40px) clamp(16px,5vw,60px)' }}>
      <h1 style={{ fontSize: 'clamp(24px,4vw,32px)', fontWeight: 'bold', color: '#1a1f2e', marginBottom: '6px' }}>⚙️ Admin Panel</h1>
      <p style={{ color: '#888', marginBottom: '24px', fontSize: '14px' }}>Manage all events</p>
      <button onClick={openAdd} style={{ backgroundColor: '#5a4fcf', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: 'bold', marginBottom: '24px' }}>+ Add New Event</button>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 2px 12px rgba(0,0,0,0.08)', minWidth: '600px' }}>
          <thead>
            <tr>
              {['Event', 'Date', 'Price', 'Seats', 'Category', 'Status', 'Actions'].map(h => (
                <th key={h} style={{ backgroundColor: '#1a1f2e', color: 'white', padding: '14px 16px', textAlign: 'left', fontSize: '13px' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {events.map(e => (
              <tr key={e.id}>
                <td style={{ padding: '14px 16px', borderBottom: '1px solid #f0f0f0', fontSize: '14px', fontWeight: 'bold', color: '#1a1f2e' }}>{e.name}</td>
                <td style={{ padding: '14px 16px', borderBottom: '1px solid #f0f0f0', fontSize: '13px', color: '#555' }}>{e.date}</td>
                <td style={{ padding: '14px 16px', borderBottom: '1px solid #f0f0f0', fontSize: '13px', color: '#555' }}>₹{e.price}</td>
                <td style={{ padding: '14px 16px', borderBottom: '1px solid #f0f0f0', fontSize: '13px', color: '#555' }}>{e.available_seats}</td>
                <td style={{ padding: '14px 16px', borderBottom: '1px solid #f0f0f0' }}>
                  <span style={{ padding: '3px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold', backgroundColor: e.category === 'upcoming' ? '#e8f4fd' : '#fef3e2', color: e.category === 'upcoming' ? '#1a6fa8' : '#e67e00' }}>{e.category}</span>
                </td>
                <td style={{ padding: '14px 16px', borderBottom: '1px solid #f0f0f0', fontSize: '13px', color: '#555' }}>{e.status}</td>
                <td style={{ padding: '14px 16px', borderBottom: '1px solid #f0f0f0' }}>
                  <button onClick={() => openEdit(e)} style={{ backgroundColor: '#f5a623', color: '#1a1f2e', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px', marginRight: '6px' }}>Edit</button>
                  <button onClick={() => del(e.id)} style={{ backgroundColor: '#ff4d4d', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 300, padding: '20px' }}>
          <div style={{ backgroundColor: 'white', borderRadius: '16px', padding: 'clamp(20px,4vw,36px)', width: '100%', maxWidth: '480px', maxHeight: '90vh', overflowY: 'auto' }}>
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '20px', color: '#1a1f2e' }}>{editEvent ? 'Edit Event' : 'Add New Event'}</h2>
            {[
              { label: 'Event Name', key: 'name', placeholder: 'Event name' },
              { label: 'Description', key: 'description', placeholder: 'Description' },
              { label: 'Date', key: 'date', placeholder: 'e.g. July 20, 2026' },
              { label: 'Price (₹)', key: 'price', placeholder: 'e.g. 1499' },
              { label: 'Image path', key: 'image', placeholder: '/images/arrahman.jpg' },
            ].map(f => (
              <div key={f.key}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#444', marginBottom: '6px' }}>{f.label}</label>
                <input style={inputStyle} value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })} placeholder={f.placeholder} />
              </div>
            ))}
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#444', marginBottom: '6px' }}>Category</label>
            <select style={inputStyle} value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
              <option value="upcoming">Upcoming</option>
              <option value="top">Top</option>
            </select>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#444', marginBottom: '6px' }}>Available Seats</label>
            <input style={inputStyle} value={form.available_seats} onChange={e => setForm({ ...form, available_seats: e.target.value })} placeholder="50" />
            <div style={{ display: 'flex', gap: '12px' }}>
              <button onClick={save} style={{ flex: 1, padding: '12px', backgroundColor: '#5a4fcf', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '15px' }}>Save</button>
              <button onClick={() => setShowModal(false)} style={{ flex: 1, padding: '12px', backgroundColor: '#eee', color: '#444', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '15px' }}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}