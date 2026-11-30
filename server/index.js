import express from 'express'
import { readDb } from './db.js'

const app = express()
const port = 3001

app.use(express.json())

// Only these fields ever leave the server, so likedBy can't sneak into a response.
function publicProfile(p) {
  return {
    id: p.id,
    name: p.name,
    age: p.age,
    photo: p.photo,
    bio: p.bio,
    city: p.city,
    college: p.college,
    interests: p.interests,
  }
}

app.get('/feed', (req, res) => {
  const db = readDb()
  const seen = new Set(db.swipes.map((s) => s.profileId))
  db.matches.forEach((m) => seen.add(m.profileId))

  const profiles = db.profiles.filter((p) => !seen.has(p.id)).map(publicProfile)
  res.json({ profiles })
})

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`)
})
