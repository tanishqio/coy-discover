import { copyFileSync } from 'node:fs'

const seedPath = new URL('./data/seed.json', import.meta.url)
const dbPath = new URL('./data/db.json', import.meta.url)

copyFileSync(seedPath, dbPath)
console.log('db.json reset from seed.json')
