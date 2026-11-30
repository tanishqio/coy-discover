import { readFileSync, writeFileSync } from 'node:fs'

const dbPath = new URL('./data/db.json', import.meta.url)

export function readDb() {
  return JSON.parse(readFileSync(dbPath, 'utf8'))
}

export function writeDb(data) {
  writeFileSync(dbPath, JSON.stringify(data, null, 2))
}
