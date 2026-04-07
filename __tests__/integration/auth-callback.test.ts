import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockExchangeCodeForSession = vi.fn()

vi.mock('@/lib/supabase.server', () => ({
  createServerSupabaseClient: vi.fn(async () => ({
    auth: { exchangeCodeForSession: mockExchangeCodeForSession },
  })),
}))

describe('GET /auth/callback', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('redirects to /account on valid code exchange', async () => {
    mockExchangeCodeForSession.mockResolvedValue({ error: null })

    const { GET } = await import('@/app/auth/callback/route')
    const req = new Request('http://localhost/auth/callback?code=valid-code')
    const res = await GET(req)

    expect(res.status).toBe(307)
    expect(res.headers.get('location')).toBe('http://localhost/account')
  })

  it('redirects to /login?error=... when no code is present', async () => {
    const { GET } = await import('@/app/auth/callback/route')
    const req = new Request('http://localhost/auth/callback')
    const res = await GET(req)

    expect(res.status).toBe(307)
    expect(res.headers.get('location')).toContain('/login?error=')
  })

  it('redirects to /login?error=... when code exchange fails', async () => {
    mockExchangeCodeForSession.mockResolvedValue({ error: { message: 'invalid code' } })

    const { GET } = await import('@/app/auth/callback/route')
    const req = new Request('http://localhost/auth/callback?code=bad-code')
    const res = await GET(req)

    expect(res.status).toBe(307)
    expect(res.headers.get('location')).toContain('/login?error=')
  })
})
