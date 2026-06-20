import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Events from './pages/Events'
import Login from './pages/Login'
import EventDetail from './pages/EventDetail'
import MyBookings from './pages/MyBookings'
import AdminPanel from './pages/AdminPanel'
import Analytics from './pages/Analytics'
import Wishlist from './pages/Wishlist'

export default function App() {
  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/events" element={<Events />} />
        <Route path="/login" element={<Login />} />
        <Route path="/events/:id" element={<EventDetail />} />
        <Route path="/mybookings" element={<MyBookings />} />
        <Route path="/admin" element={<AdminPanel />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/wishlist" element={<Wishlist />} />
      </Routes>
    </Router>
  )
}