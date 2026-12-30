// @vitest-environment node
// Runs the real Better Auth setup against a throwaway in-memory database.
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { getMigrations } from 'better-auth/db/migration'

const mocks = vi.hoisted(() => {
  process.env.BETTER_AUTH_SECRET = 'test-secret-that-is-long-enough-for-tests'
  process.env.BETTER_AUTH_URL = 'http://localhost:3001'
  return { send: vi.fn(), pending: [] as Promise<unknown>[] }
})
vi.mock('@/lib/db', async () => {
  // @ts-expect-error -- built into Node 22, but missing from @types/node 20
  const { DatabaseSync } = await import('node:sqlite')
  return { pool: new DatabaseSync(':memory:') }
})
vi.mock('@/lib/resend', () => ({ FROM: 'test@example.com', resend: { emails: { send: mocks.send } } }))
vi.mock('next/server', () => ({ after: (fn: () => Promise<unknown>) => mocks.pending.push(fn()) }))

import { auth } from '@/lib/auth'

const EMAIL = 'jane@example.com'
const base = 'http://localhost:3001/api/auth'
const post = (path: string, body: unknown, headers: Record<string, string> = {}) =>
  auth.handler(
    new Request(base + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'http://localhost:3001', ...headers },
      body: JSON.stringify(body),
    })
  )
const signIn = (password: string) => post('/sign-in/email', { email: EMAIL, password })

async function requestLink(email = EMAIL) {
  mocks.send.mockClear()
  const res = await post('/request-password-reset', { email, redirectTo: '/reset-password' })
  await Promise.all(mocks.pending.splice(0))
  const html: string | undefined = mocks.send.mock.calls[0]?.[0].html
  const link = html?.match(/href="(http[^"]+reset-password[^"]+)"/)?.[1].replaceAll('&amp;', '&')
  return { res, link }
}
async function tokenFrom(link: string) {
  const res = await auth.handler(new Request(link))
  return new URL(res.headers.get('location')!)
}

describe('password reset', () => {
  beforeAll(async () => {
    await (await getMigrations(auth.options)).runMigrations()
    mocks.send.mockResolvedValue({ error: null })
    await post('/sign-up/email', { email: EMAIL, password: 'OldPass1!', name: 'Jane' })
    const ctx = await auth.$context
    ctx.skipOriginCheck = false // Better Auth turns this check off in tests
    await ctx.internalAdapter.updateUserByEmail(EMAIL, { emailVerified: true })
  })
  beforeEach(() => {
    mocks.send.mockResolvedValue({ error: null })
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  it('changes the password, signs out old sessions, and works only once', async () => {
    const before = await signIn('OldPass1!')
    expect(before.status).toBe(200)
    const cookie = before.headers.get('set-cookie')!.split(';')[0]
    const session = async () =>
      (await auth.handler(new Request(`${base}/get-session`, { headers: { cookie } }))).json()
    expect((await session()).user.email).toBe(EMAIL)

    const { link } = await requestLink()
    const landing = await tokenFrom(link!)
    expect(landing.pathname).toBe('/reset-password')
    const token = landing.searchParams.get('token')

    expect((await post('/reset-password', { newPassword: 'NewPass1!', token })).status).toBe(200)
    expect((await signIn('OldPass1!')).status).toBe(401)
    expect((await signIn('NewPass1!')).status).toBe(200)
    expect(await session()).toBeNull()

    const again = await post('/reset-password', { newPassword: 'Another1!', token })
    expect(again.status).toBe(400)
    expect((await again.json()).code).toBe('INVALID_TOKEN')
  })

  it('answers the same for unknown emails and failed sends', async () => {
    const known = await requestLink()
    const unknown = await requestLink('nobody@example.com')
    expect(mocks.send).not.toHaveBeenCalled()
    mocks.send.mockResolvedValue({ error: { message: 'Domain not verified' } })
    const failed = await requestLink()

    const bodies = await Promise.all([known, unknown, failed].map(async ({ res }) => [res.status, await res.json()]))
    expect(bodies[0][0]).toBe(200)
    expect(bodies[1]).toEqual(bodies[0])
    expect(bodies[2]).toEqual(bodies[0])
  })

  it('rejects a link after an hour', async () => {
    const { link } = await requestLink()
    vi.useFakeTimers({ toFake: ['Date'], now: Date.now() + 61 * 60 * 1000 })
    try {
      expect((await tokenFrom(link!)).searchParams.get('error')).toBe('INVALID_TOKEN')
    } finally {
      vi.useRealTimers()
    }
  })

  it('refuses to send people to another site', async () => {
    const res = await post('/request-password-reset', { email: EMAIL, redirectTo: 'https://evil.example/x' })
    expect(res.status).toBe(403)
  })
})
