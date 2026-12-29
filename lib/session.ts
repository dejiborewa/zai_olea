// Server-only helper for reading the current session in Server Components,
// Server Actions and Route Handlers.
import { headers } from 'next/headers'
import { auth } from './auth'

export async function getSession() {
  return auth.api.getSession({ headers: await headers() })
}
