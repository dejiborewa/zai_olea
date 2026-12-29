// Creates the app tables + seed data (db/schema.sql) and the Better Auth tables
// in the database at DATABASE_URL. Safe to re-run.
//
//   npm run db:setup
import { readFile } from 'node:fs/promises'
import { Pool } from '@neondatabase/serverless'
import { getMigrations } from 'better-auth/db/migration'

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is not set. Add it to .env.local first.')
  process.exit(1)
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL })

try {
  const schema = await readFile(new URL('../db/schema.sql', import.meta.url), 'utf8')
  await pool.query(schema)
  console.log('✓ App tables and seed data ready')

  const { toBeCreated, toBeAdded, runMigrations } = await getMigrations({ database: pool })
  if (toBeCreated.length || toBeAdded.length) {
    await runMigrations()
    console.log(`✓ Better Auth tables created: ${toBeCreated.map((t) => t.table).join(', ') || '(columns added)'}`)
  } else {
    console.log('✓ Better Auth tables already up to date')
  }

  const { rows } = await pool.query('select count(*)::int as n from products')
  console.log(`✓ ${rows[0].n} products in the database`)
} finally {
  await pool.end()
}
