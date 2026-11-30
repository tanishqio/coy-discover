import express from 'express'
import { readDb, writeDb } from './db.js'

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

app.post('/swipe', (req, res) => {
  const { profileId, action } = req.body ?? {}
  if (typeof profileId !== 'string' || !profileId || !['like', 'pass'].includes(action)) {
    return res.status(400).json({ error: 'Send a profileId and an action of "like" or "pass"' })
  }

  // Read, change and write in one go with no await in between, so two quick
  // requests can't interleave and overwrite each other.
  const db = readDb()
  if (profileId === db.currentUser.id) {
    return res.status(400).json({ error: 'You cannot swipe on yourself' })
  }
  const profile = db.profiles.find((p) => p.id === profileId)
  if (!profile) {
    return res.status(404).json({ error: 'Profile not found' })
  }
  if (db.swipes.some((s) => s.profileId === profileId)) {
    return res.status(409).json({ error: 'You already swiped on this profile' })
  }

  db.swipes.push({ profileId, action })
  const match = action === 'like' && db.likedBy.includes(profileId)
  if (match) db.matches.push({ profileId })
  writeDb(db)

  if (match) return res.json({ match: true, profile: publicProfile(profile) })
  res.json({ match: false })
})

app.get('/matches', (req, res) => {
  const db = readDb()
  // Newest match first. Only ids in matches are used, never likedBy.
  const matches = db.matches
    .map((m) => db.profiles.find((p) => p.id === m.profileId))
    .filter(Boolean)
    .reverse()
    .map(publicProfile)
  res.json({ matches })
})

// Bad JSON in the body ends up here; answer with JSON instead of an HTML page.
app.use((err, req, res, next) => {
  res.status(err.status || 500).json({ error: err.status ? 'Invalid request body' : 'Server error' })
})

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`)
})
