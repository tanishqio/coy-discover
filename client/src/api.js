export async function getFeed() {
  const res = await fetch('/feed')
  if (!res.ok) throw new Error('Could not load the feed')
  return res.json()
}

export async function getMatches() {
  const res = await fetch('/matches')
  if (!res.ok) throw new Error('Could not load matches')
  return res.json()
}

export async function postSwipe(profileId, action) {
  const res = await fetch('/swipe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ profileId, action }),
  })
  const data = await res.json()
  if (!res.ok) {
    const err = new Error(data.error)
    err.status = res.status
    throw err
  }
  return data
}
