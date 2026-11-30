import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getMatches } from '../api.js'

function Matches() {
  const [matches, setMatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getMatches()
      .then((data) => setMatches(data.matches))
      .catch(() => setError('Could not load matches. Is the server running?'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <>
      <header className="page-header">
        <h1 className="page-title">Matches</h1>
        <Link to="/discover" className="header-link">
          Back
        </Link>
      </header>

      {loading && <p className="notice">Loading…</p>}
      {error && <p className="error">{error}</p>}

      {!loading && !error && matches.length === 0 && (
        <div className="empty">
          <h2>No matches yet</h2>
          <p>When someone you like likes you back, they show up here.</p>
          <Link to="/discover" className="action like">
            Start swiping
          </Link>
        </div>
      )}

      <ul className="match-list">
        {matches.map((m) => (
          <li key={m.id}>
            <img src={m.photo} alt={m.name} />
            <div>
              <strong>
                {m.name}, {m.age}
              </strong>
              <p>{[m.city, m.college].filter(Boolean).join(' · ')}</p>
              <p>{m.bio}</p>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}

export default Matches
