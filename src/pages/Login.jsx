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
    <>
      <style>{`
        .login-page {
          min-height: 100vh;
          background-color: #f5f5f5;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }
        .login-box {
          background-color: white;
          border-radius: 16px;
          padding: 40px;
          width: 100%;
          max-width: 420px;
          box-shadow: 0 4px 24px rgba(0,0,0,0.1);
        }
        .login-title {
          font-size: 24px;
          font-weight: bold;
          color: #1a1f2e;
          margin-bottom: 24px;
          text-align: center;
        }
        .login-tabs {
          display: flex;
          margin-bottom: 28px;
          border-bottom: 2px solid #eee;
        }
        .login-tab {
          flex: 1;
          padding: 12px;
          border: none;
          background: none;
          font-size: 15px;
          font-weight: bold;
          cursor: pointer;
          margin-bottom: -2px;
          transition: color 0.2s;
        }
        .login-input {
          width: 100%;
          padding: 12px;
          border: 1.5px solid #ddd;
          border-radius: 8px;
          font-size: 15px;
          margin-bottom: 14px;
          outline: none;
          box-sizing: border-box;
          transition: border-color 0.2s;
        }
        .login-input:focus { border-color: #5a4fcf; }
        .login-label {
          display: block;
          font-size: 13px;
          font-weight: 600;
          color: #444;
          margin-bottom: 6px;
        }
        .login-btn {
          width: 100%;
          padding: 13px;
          background-color: #5a4fcf;
          color: white;
          border: none;
          border-radius: 8px;
          font-size: 16px;
          font-weight: bold;
          cursor: pointer;
          transition: opacity 0.2s;
        }
        .login-btn:hover { opacity: 0.9; }
        .login-error {
          background-color: #ffe5e5;
          color: #cc0000;
          padding: 10px 14px;
          border-radius: 8px;
          margin-bottom: 16px;
          font-size: 14px;
        }
        .login-success {
          background-color: #e5ffe9;
          color: #007a1f;
          padding: 10px 14px;
          border-radius: 8px;
          margin-bottom: 16px;
          font-size: 14px;
        }

        @media (max-width: 480px) {
          .login-box { padding: 24px 20px; }
          .login-title { font-size: 20px; }
        }
      `}</style>

      <div className="login-page">
        <div className="login-box">
          <h1 className="login-title">🎵 ConcertHub</h1>
          <div className="login-tabs">
            {['login', 'register'].map(t => (
              <button key={t} className="login-tab"
                onClick={() => { setTab(t); setError(''); setSuccess('') }}
                style={{ color: tab === t ? '#5a4fcf' : '#aaa', borderBottom: tab === t ? '3px solid #5a4fcf' : '3px solid transparent' }}>
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
          {error && <div className="login-error">{error}</div>}
          {success && <div className="login-success">{success}</div>}
          {tab === 'login' ? (
            <>
              <label className="login-label">Email</label>
              <input className="login-input" type="email" placeholder="you@example.com" value={loginData.email} onChange={e => setLoginData({ ...loginData, email: e.target.value })} />
              <label className="login-label">Password</label>
              <input className="login-input" type="password" placeholder="Your password" value={loginData.password} onChange={e => setLoginData({ ...loginData, password: e.target.value })} />
              <button className="login-btn" onClick={handleLogin}>Login</button>
            </>
          ) : (
            <>
              <label className="login-label">Full Name</label>
              <input className="login-input" type="text" placeholder="Your name" value={regData.name} onChange={e => setRegData({ ...regData, name: e.target.value })} />
              <label className="login-label">Email</label>
              <input className="login-input" type="email" placeholder="you@example.com" value={regData.email} onChange={e => setRegData({ ...regData, email: e.target.value })} />
              <label className="login-label">Password</label>
              <input className="login-input" type="password" placeholder="Create password" value={regData.password} onChange={e => setRegData({ ...regData, password: e.target.value })} />
              <label className="login-label">Confirm Password</label>
              <input className="login-input" type="password" placeholder="Repeat password" value={regData.confirm} onChange={e => setRegData({ ...regData, confirm: e.target.value })} />
              <button className="login-btn" onClick={handleRegister}>Register</button>
            </>
          )}
        </div>
      </div>
    </>
  )
}