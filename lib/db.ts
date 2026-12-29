// Server-only Neon Postgres access. Never import from Client Components.
import { neon, Pool, type NeonQueryFunction } from '@neondatabase/serverless'

function connectionString(): string {
  const url = process.env.DATABASE_URL
  if (!url) {
    throw new Error('Database is not configured. Set DATABASE_URL in .env.local')
  }
  return url
}

let _sql: NeonQueryFunction<false, false> | null = null

// HTTP driver: fastest for one-shot queries from Server Components and Route Handlers.
// Use sql.query(text, params) for parameterised queries.
export function getSql(): NeonQueryFunction<false, false> {
  if (!_sql) _sql = neon(connectionString())
  return _sql
}

// Pooled WebSocket connection (node-postgres compatible), used by Better Auth.
// No connection is opened until the first query, so importing this without
// DATABASE_URL (e.g. during `next build`) is safe.
export const pool = new Pool({ connectionString: process.env.DATABASE_URL })
