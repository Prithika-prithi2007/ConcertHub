import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const API = 'http://127.0.0.1:5000'

export default function Login() {
  const navigate = useNavigate()
  const [tab, setTab] = useState('login')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loginData, setLoginData] = useState({ email: '', password: '' })
  const [regData, setRegData] = useState({ name: '', email: '', password: '', confirm: '' })

  const inputStyle = { width: '100%', padding: '12px', border: '1.5px solid #ddd', borderRadius: '8px', fontSize: '15px', marginBottom: '14px', outline: 'none', boxSizing: 'border-box' }
  const labelStyle = { display: 'block', fontSize: '13px', fontWeight: '600', color: '#444', marginBottom: '6px' }

  const handleLogin = async () => {
    setError('')
    if (!loginData.email || !loginData.password) return setError('Please fill all fields')
    try {
      const res = await fetch(`${API}/api/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(loginData) })
      const data = await res.json()
      if (!res.ok) return setError(data.error)
      localStorage.setItem('user', JSON.stringify(data.user))
      window.location.href = '/'
    } catch { setError('Cannot connect to server') }
  }

  const handleRegister = async () => {
    setError(''); setSuccess('')
    if (!regData.name || !regData.email || !regData.password) return setError('Please fill all fields')
    if (regData.password !== regData.confirm) return setError('Passwords do not match')
    try {
      const res = await fetch(`${API}/api/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(regData) })
      const data = await res.json()
      if (!res.ok) return setError(data.error)
      setSuccess('Registered! Please login.')
      setTab('login')
    } catch { setError('Cannot connect to server') }
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f5f5f5', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div style={{ backgroundColor: 'white', borderRadius: '16px', padding: 'clamp(24px,5vw,40px)', width: '100%', maxWidth: '420px', boxShadow: '0 4px 24px rgba(0,0,0,0.1)' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1a1f2e', marginBottom: '24px', textAlign: 'center' }}>🎵 ConcertHub</h1>
        <div style={{ display: 'flex', marginBottom: '28px', borderBottom: '2px solid #eee' }}>
          {['login', 'register'].map(t => (
            <button key={t} onClick={() => { setTab(t); setError(''); setSuccess('') }}
              style={{ flex: 1, padding: '12px', border: 'none', background: 'none', fontSize: '15px', fontWeight: 'bold', cursor: 'pointer', color: tab === t ? '#5a4fcf' : '#aaa', borderBottom: tab === t ? '3px solid #5a4fcf' : '3px solid transparent', marginBottom: '-2px', textTransform: 'capitalize' }}>
              {t}
            </button>
          ))}
        </div>
        {error && <div style={{ backgroundColor: '#ffe5e5', color: '#cc0000', padding: '10px 14px', borderRadius: '8px', marginBottom: '16px', fontSize: '14px' }}>{error}</div>}
        {success && <div style={{ backgroundColor: '#e5ffe9', color: '#007a1f', padding: '10px 14px', borderRadius: '8px', marginBottom: '16px', fontSize: '14px' }}>{success}</div>}
        {tab === 'login' ? (
          <>
            <label style={labelStyle}>Email</label>
            <input style={inputStyle} type="email" placeholder="you@example.com" value={loginData.email} onChange={e => setLoginData({ ...loginData, email: e.target.value })} />
            <label style={labelStyle}>Password</label>
            <input style={inputStyle} type="password" placeholder="Your password" value={loginData.password} onChange={e => setLoginData({ ...loginData, password: e.target.value })} />
            <button onClick={handleLogin} style={{ width: '100%', padding: '13px', backgroundColor: '#5a4fcf', color: 'white', border: 'none', borderRadius: '8px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer' }}>Login</button>
          </>
        ) : (
          <>
            <label style={labelStyle}>Full Name</label>
            <input style={inputStyle} type="text" placeholder="Your name" value={regData.name} onChange={e => setRegData({ ...regData, name: e.target.value })} />
            <label style={labelStyle}>Email</label>
            <input style={inputStyle} type="email" placeholder="you@example.com" value={regData.email} onChange={e => setRegData({ ...regData, email: e.target.value })} />
            <label style={labelStyle}>Password</label>
            <input style={inputStyle} type="password" placeholder="Create password" value={regData.password} onChange={e => setRegData({ ...regData, password: e.target.value })} />
            <label style={labelStyle}>Confirm Password</label>
            <input style={inputStyle} type="password" placeholder="Repeat password" value={regData.confirm} onChange={e => setRegData({ ...regData, confirm: e.target.value })} />
            <button onClick={handleRegister} style={{ width: '100%', padding: '13px', backgroundColor: '#5a4fcf', color: 'white', border: 'none', borderRadius: '8px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer' }}>Register</button>
          </>
        )}
      </div>
    </div>
  )
}