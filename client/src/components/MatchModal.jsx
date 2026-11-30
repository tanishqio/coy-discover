function MatchModal({ profile, onClose }) {
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="match-title">
      <div className="match">
        <img className="match-photo" src={profile.photo} alt={profile.name} />
        <h2 id="match-title" className="match-title">It's a match!</h2>
        <p className="match-text">You and {profile.name} liked each other.</p>
        <button className="action like" onClick={onClose} autoFocus>
          Keep swiping
        </button>
      </div>
    </div>
  )
}

export default MatchModal
