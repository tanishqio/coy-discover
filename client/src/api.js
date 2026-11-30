export async function getFeed() {
  const res = await fetch('/feed')
  if (!res.ok) throw new Error('Could not load the feed')
  return res.json()
}
