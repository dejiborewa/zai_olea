import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

const mockGetUser = vi.fn()

vi.mock('@supabase/ssr', () => ({
  createServerClient: vi.fn(() => ({
    auth: { getUser: mockGetUser },
  })),
}))

// Provide env vars required by proxy.ts
process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://test.supabase.co'
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'test-anon-key'

describe('proxy', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('redirects unauthenticated request to /account → /login', async () => {
    mockGetUser.mockResolvedValue({ data: { user: null } })

    const { proxy } = await import('@/proxy')
    const req = new NextRequest('http://localhost/account')
    const res = await proxy(req)

    expect(res.status).toBe(307)
    expect(res.headers.get('location')).toContain('/login')
  })

  it('passes through authenticated request to /account', async () => {
    mockGetUser.mockResolvedValue({ data: { user: { id: 'user-1' } } })

    const { proxy } = await import('@/proxy')
    const req = new NextRequest('http://localhost/account')
    const res = await proxy(req)

    expect(res.status).not.toBe(307)
    expect(res.headers.get('location')).toBeNull()
  })

  it('passes through unauthenticated request to /shop (unprotected)', async () => {
    mockGetUser.mockResolvedValue({ data: { user: null } })

    const { proxy } = await import('@/proxy')
    const req = new NextRequest('http://localhost/shop')
    const res = await proxy(req)

    expect(res.status).not.toBe(307)
    expect(res.headers.get('location')).toBeNull()
  })
})
