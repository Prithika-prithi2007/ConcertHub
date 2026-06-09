const concerts = [
  {
    id: 1,
    name: 'AR Rahman Live in Chennai',
    venue: 'Chennai Trade Centre',
    date: 'July 20, 2026',
    price: '₹1,499',
    image: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400',
  },
  {
    id: 2,
    name: 'Anirudh Hukum World Tour',
    venue: 'Bangalore Palace Grounds',
    date: 'August 10, 2026',
    price: '₹1,999',
    image: 'https://images.unsplash.com/photo-1501386761578-eaa54b7b1b9a?w=400',
  },
  {
    id: 3,
    name: 'Yuvan Shankar Raja Live',
    venue: 'Nehru Indoor Stadium',
    date: 'September 05, 2026',
    price: '₹1,299',
    image: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=400',
  },
]

const styles = {
  page: { padding: '40px 60px', backgroundColor: '#f5f5f5', minHeight: '90vh' },
  title: { textAlign: 'center', fontSize: '36px', fontWeight: 'bold', marginBottom: '40px', color: '#1a1f2e' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '30px' },
  card: { backgroundColor: 'white', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 4px 16px rgba(0,0,0,0.1)' },
  img: { width: '100%', height: '220px', objectFit: 'cover' },
  cardBody: { padding: '20px' },
  cardTitle: { fontSize: '20px', fontWeight: 'bold', marginBottom: '12px', color: '#1a1f2e' },
  detail: { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px', color: '#555', fontSize: '14px' },
  button: {
    marginTop: '16px',
    width: '100%',
    padding: '12px',
    backgroundColor: '#5a4fcf',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: 'bold',
    cursor: 'pointer',
  },
}

function Events() {
  return (
    <div style={styles.page}>
      <h1 style={styles.title}>Upcoming Concerts</h1>
      <div style={styles.grid}>
        {concerts.map(concert => (
          <div key={concert.id} style={styles.card}>
            <img src={concert.image} alt={concert.name} style={styles.img} />
            <div style={styles.cardBody}>
              <h2 style={styles.cardTitle}>{concert.name}</h2>
              <p style={styles.detail}>📍 {concert.venue}</p>
              <p style={styles.detail}>📅 {concert.date}</p>
              <p style={styles.detail}>🎟️ Starting from {concert.price}</p>
              <button style={styles.button}>View Details</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Events