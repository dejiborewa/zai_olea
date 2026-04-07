import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

const mockSingle = vi.fn()

vi.mock('@/lib/supabase', () => ({
  getSupabaseAdmin: vi.fn(() => ({
    from: () => ({
      insert: () => ({
        select: () => ({
          single: mockSingle,
        }),
      }),
    }),
  })),
}))

describe('POST /api/orders', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  const orderBody = {
    customer_name: 'Jane Doe',
    customer_email: 'jane@example.com',
    customer_phone: '08012345678',
    shipping_address: '123 Main St, Lagos, Lagos',
    items: [],
    total: 15000,
    status: 'paid',
    paystack_ref: 'ZO_123',
  }

  it('returns order JSON on success', async () => {
    const fakeOrder = { id: 'order-1', ...orderBody }
    mockSingle.mockResolvedValue({ data: fakeOrder, error: null })

    const { POST } = await import('@/app/api/orders/route')
    const req = new NextRequest('http://localhost/api/orders', {
      method: 'POST',
      body: JSON.stringify(orderBody),
      headers: { 'Content-Type': 'application/json' },
    })

    const res = await POST(req)
    const json = await res.json()

    expect(res.status).toBe(200)
    expect(json.order).toEqual(fakeOrder)
  })

  it('returns 500 with error message on Supabase error', async () => {
    mockSingle.mockResolvedValue({ data: null, error: { message: 'DB error' } })

    const { POST } = await import('@/app/api/orders/route')
    const req = new NextRequest('http://localhost/api/orders', {
      method: 'POST',
      body: JSON.stringify(orderBody),
      headers: { 'Content-Type': 'application/json' },
    })

    const res = await POST(req)
    const json = await res.json()

    expect(res.status).toBe(500)
    expect(json.error).toBe('DB error')
  })
})
