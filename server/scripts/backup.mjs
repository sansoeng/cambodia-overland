import fs from 'node:fs'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'

const dataDir = path.resolve(process.cwd(), process.env.DATA_DIR || './data')
const dbPath = path.join(dataDir, 'content.db')
const backupDir = path.join(dataDir, 'backups')
const keepDays = Number(process.env.BACKUP_KEEP_DAYS || 30)

if (!fs.existsSync(dbPath)) {
  console.error(`[backup] database not found at ${dbPath}`)
  process.exit(1)
}

fs.mkdirSync(backupDir, { recursive: true })
const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
const outFile = path.join(backupDir, `overland-${stamp}.db`)

const db = new DatabaseSync(dbPath)
db.exec(`VACUUM INTO '${outFile.replace(/'/g, "''")}'`)
db.close()

const cutoff = Date.now() - keepDays * 24 * 60 * 60 * 1000
for (const entry of fs.readdirSync(backupDir)) {
  if (!entry.endsWith('.db')) continue
  const full = path.join(backupDir, entry)
  const stat = fs.statSync(full)
  if (stat.mtimeMs < cutoff) fs.unlinkSync(full)
}

console.log(`[backup] created ${outFile}`)
