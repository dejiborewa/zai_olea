import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

const mockGetSessionCookie = vi.fn()

vi.mock('better-auth/cookies', () => ({
  getSessionCookie: mockGetSessionCookie,
}))

describe('proxy', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('redirects unauthenticated request to /account → /login', async () => {
    mockGetSessionCookie.mockReturnValue(null)

    const { proxy } = await import('@/proxy')
    const res = await proxy(new NextRequest('http://localhost/account'))

    expect(res.status).toBe(307)
    const location = new URL(res.headers.get('location')!)
    expect(location.pathname).toBe('/login')
    expect(location.searchParams.get('next')).toBe('/account')
  })

  it('passes through request to /account with a session cookie', async () => {
    mockGetSessionCookie.mockReturnValue('session-token')

    const { proxy } = await import('@/proxy')
    const res = await proxy(new NextRequest('http://localhost/account'))

    expect(res.status).not.toBe(307)
    expect(res.headers.get('location')).toBeNull()
  })

  it('passes through unauthenticated request to /shop (unprotected)', async () => {
    mockGetSessionCookie.mockReturnValue(null)

    const { proxy } = await import('@/proxy')
    const res = await proxy(new NextRequest('http://localhost/shop'))

    expect(res.status).not.toBe(307)
    expect(res.headers.get('location')).toBeNull()
  })
})
