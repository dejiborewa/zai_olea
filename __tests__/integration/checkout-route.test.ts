import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

const mockGetProductsByIds = vi.fn()
const mockCreatePendingOrder = vi.fn()

vi.mock('@/lib/data', () => ({
  getProductsByIds: mockGetProductsByIds,
  createPendingOrder: mockCreatePendingOrder,
}))

const PRODUCT_ID = '11111111-1111-4111-8111-111111111111'

const customer = {
  method: 'delivery',
  full_name: 'Jane Doe',
  email: 'jane@example.com',
  phone: '+234 8012345678',
  address: '12 Adeola Odeku Street',
  city: 'Victoria Island',
}

function makeRequest(body: unknown) {
  return new NextRequest('http://localhost/api/checkout', {
    method: 'POST',
    body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('POST /api/checkout', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockGetProductsByIds.mockResolvedValue([
      { id: PRODUCT_ID, name: 'Oud Oil', slug: 'oud-oil', price: 20000, stock_quantity: 5, images: ['img'], size: '30ml' },
    ])
    mockCreatePendingOrder.mockImplementation(async (o) => ({ ...o, status: 'pending' }))
  })

  it('prices from the database, ignoring any price the browser sends', async () => {
    const { POST } = await import('@/app/api/checkout/route')
    const res = await POST(makeRequest({
      customer,
      items: [{ id: PRODUCT_ID, quantity: 2, price: 1 }],
      total: 1,
    }))
    const json = await res.json()

    expect(res.status).toBe(200)
    // 2 × ₦20,000 + ₦6,000 delivery (Ikoyi – VI – Lekki Phase 1)
    expect(json.total).toBe(46000)
    expect(json.amount).toBe(4600000)
    expect(json.reference).toMatch(/^ZO_/)
    expect(mockCreatePendingOrder).toHaveBeenCalledWith(expect.objectContaining({
      total: 46000,
      subtotal: 40000,
      delivery_fee: 6000,
      shipping_address: '12 Adeola Odeku Street, Victoria Island, Lagos',
      paystack_ref: json.reference,
    }))
  })

  it('takes a store pickup order without an address or fee', async () => {
    const { POST } = await import('@/app/api/checkout/route')
    const res = await POST(makeRequest({
      customer: { ...customer, method: 'pickup', address: '', city: '' },
      items: [{ id: PRODUCT_ID, quantity: 1 }],
    }))
    expect(res.status).toBe(200)
    expect((await res.json()).amount).toBe(2000000)
    expect(mockCreatePendingOrder).toHaveBeenCalledWith(expect.objectContaining({
      total: 20000,
      delivery_fee: 0,
      delivery_region: 'Store pickup',
      shipping_address: 'AP Filling Station, Ojodu (Weekdays, 10 AM – 4 PM)',
    }))
  })

  it('still requires an address for delivery', async () => {
    const { POST } = await import('@/app/api/checkout/route')
    const res = await POST(makeRequest({
      customer: { ...customer, address: '' },
      items: [{ id: PRODUCT_ID, quantity: 1 }],
    }))
    expect(res.status).toBe(400)
    expect(mockCreatePendingOrder).not.toHaveBeenCalled()
  })

  it('rejects areas outside Lagos delivery regions', async () => {
    const { POST } = await import('@/app/api/checkout/route')
    const res = await POST(makeRequest({ customer: { ...customer, city: 'Abuja' }, items: [{ id: PRODUCT_ID, quantity: 1 }] }))
    expect(res.status).toBe(400)
    expect(mockCreatePendingOrder).not.toHaveBeenCalled()
  })

  it('rejects products that no longer exist', async () => {
    mockGetProductsByIds.mockResolvedValue([])
    const { POST } = await import('@/app/api/checkout/route')
    const res = await POST(makeRequest({ customer, items: [{ id: PRODUCT_ID, quantity: 1 }] }))
    expect(res.status).toBe(422)
    expect(mockCreatePendingOrder).not.toHaveBeenCalled()
  })

  it('refuses to start payment for more than is in stock', async () => {
    const { POST } = await import('@/app/api/checkout/route')
    const res = await POST(makeRequest({ customer, items: [{ id: PRODUCT_ID, quantity: 6 }] }))
    expect(res.status).toBe(422)
    expect((await res.json()).error).toMatch(/Only 5 of Oud Oil left/)
    expect(mockCreatePendingOrder).not.toHaveBeenCalled()
  })

  it('rejects an empty cart', async () => {
    const { POST } = await import('@/app/api/checkout/route')
    const res = await POST(makeRequest({ customer, items: [] }))
    expect(res.status).toBe(400)
  })
})
