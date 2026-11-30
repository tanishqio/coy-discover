import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { getFeed, postSwipe } from '../api.js'
import ProfileCard from '../components/ProfileCard.jsx'
import MatchModal from '../components/MatchModal.jsx'

const SWIPE_DISTANCE = 100
const FLING_SPEED = 0.5 // px per ms
const FLY_MS = 300

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function clamp(n) {
  return Math.max(0, Math.min(1, n))
}

function Discover() {
  const [profiles, setProfiles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [dragX, setDragX] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [leaving, setLeaving] = useState(null) // 'like' or 'pass' while the card flies off
  const [match, setMatch] = useState(null)
  // A ref, not state, so two clicks in the same tick can't both get through.
  const busy = useRef(false)
  const dragStart = useRef(null)

  useEffect(() => {
    getFeed()
      .then((data) => setProfiles(data.profiles))
      .catch(() => setError('Could not load profiles. Is the server running?'))
      .finally(() => setLoading(false))
  }, [])

  const current = profiles[0]

  async function swipe(action) {
    if (!current || busy.current) return
    busy.current = true
    setLeaving(action)
    setError('')

    try {
      const [result] = await Promise.all([postSwipe(current.id, action), wait(FLY_MS)])
      setProfiles((list) => list.slice(1))
      if (result.match) setMatch(result.profile)
    } catch (err) {
      // 409 means the server already has this swipe, so the card can go.
      if (err.status === 409) setProfiles((list) => list.slice(1))
      else setError('Swipe failed. Please try again.')
    }

    setLeaving(null)
    setDragX(0)
    busy.current = false
  }

  function onPointerDown(e) {
    if (busy.current) return
    e.currentTarget.setPointerCapture(e.pointerId)
    dragStart.current = { x: e.clientX, time: Date.now() }
    setDragging(true)
  }

  function onPointerMove(e) {
    if (!dragStart.current) return
    setDragX(e.clientX - dragStart.current.x)
  }

  function onPointerUp(e) {
    if (!dragStart.current) return
    const dx = e.clientX - dragStart.current.x
    const speed = Math.abs(dx) / (Date.now() - dragStart.current.time || 1)
    dragStart.current = null
    setDragging(false)

    const flung = Math.abs(dx) > 30 && speed > FLING_SPEED
    if (Math.abs(dx) > SWIPE_DISTANCE || flung) swipe(dx > 0 ? 'like' : 'pass')
    else setDragX(0)
  }

  function onPointerCancel() {
    dragStart.current = null
    setDragging(false)
    setDragX(0)
  }

  let transform = `translateX(${dragX}px) rotate(${dragX / 20}deg)`
  if (leaving) {
    const dir = leaving === 'like' ? 1 : -1
    transform = `translateX(${dir * 600}px) rotate(${dir * 30}deg)`
  }
  const likeHint = leaving === 'like' ? 1 : clamp(dragX / SWIPE_DISTANCE)
  const passHint = leaving === 'pass' ? 1 : clamp(-dragX / SWIPE_DISTANCE)

  return (
    <div className="discover">
      <header className="page-header">
        <h1 className="page-title">Discover</h1>
        <Link to="/discover/matches" className="header-link">
          ♥ Matches
        </Link>
      </header>

      <div className="deck">
        {/* The next card sits underneath so it is already there when the top one leaves. */}
        {profiles
          .slice(0, 2)
          .reverse()
          .map((profile) =>
            profile === current ? (
              <div
                key={profile.id}
                className={leaving ? 'swipe leaving' : 'swipe'}
                style={{ transform, transition: dragging && !leaving ? 'none' : undefined }}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerCancel}
              >
                <span className="hint hint-like" style={{ opacity: likeHint }}>
                  LIKE
                </span>
                <span className="hint hint-pass" style={{ opacity: passHint }}>
                  PASS
                </span>
                <ProfileCard profile={profile} />
              </div>
            ) : (
              <div key={profile.id} className="swipe behind">
                <ProfileCard profile={profile} />
              </div>
            ),
          )}
        {loading && <p className="notice">Loading…</p>}
        {!loading && !current && !error && (
          <div className="empty">
            <h2>You're all caught up</h2>
            <p>You've seen everyone for now. Your matches are saved in Matches.</p>
            <Link to="/discover/matches" className="action like">
              See matches
            </Link>
          </div>
        )}
      </div>

      {error && <p className="error">{error}</p>}

      {current && (
        <div className="actions">
          <button className="action pass" onClick={() => swipe('pass')} disabled={leaving !== null}>
            ✕ Pass
          </button>
          <button className="action like" onClick={() => swipe('like')} disabled={leaving !== null}>
            ♥ Like
          </button>
        </div>
      )}

      {match && <MatchModal profile={match} onClose={() => setMatch(null)} />}
    </div>
  )
}

export default Discover
