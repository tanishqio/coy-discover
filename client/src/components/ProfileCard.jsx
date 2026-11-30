function ProfileCard({ profile }) {
  const place = [profile.city, profile.college].filter(Boolean).join(' · ')

  return (
    <article className="card">
      <div className="card-photo">
        <img src={profile.photo} alt={profile.name} draggable="false" />
        <h2 className="card-name">
          {profile.name}, <span>{profile.age}</span>
        </h2>
      </div>
      <div className="card-info">
        {place && <p className="card-place">{place}</p>}
        <p className="card-bio">{profile.bio}</p>
        <ul className="chips">
          {profile.interests.map((interest) => (
            <li key={interest}>{interest}</li>
          ))}
        </ul>
      </div>
    </article>
  )
}

export default ProfileCard
