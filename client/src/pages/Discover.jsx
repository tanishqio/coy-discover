import { useEffect, useState } from 'react'
import { getFeed } from '../api.js'
import ProfileCard from '../components/ProfileCard.jsx'

function Discover() {
  const [profiles, setProfiles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getFeed()
      .then((data) => setProfiles(data.profiles))
      .catch(() => setError('Could not load profiles. Is the server running?'))
      .finally(() => setLoading(false))
  }, [])

  const current = profiles[0]

  return (
    <div className="discover">
      <header className="page-header">
        <h1 className="page-title">Discover</h1>
      </header>

      <div className="deck">
        {current && <ProfileCard key={current.id} profile={current} />}
        {loading && <p className="notice">Loading…</p>}
        {error && <p className="notice">{error}</p>}
        {!loading && !error && !current && <p className="notice">No one new right now.</p>}
      </div>
    </div>
  )
}

export default Discover
