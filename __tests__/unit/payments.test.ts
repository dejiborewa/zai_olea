import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createHmac } from 'node:crypto'

const mockGetOrderByRef = vi.fn()
const mockMarkOrderPaid = vi.fn()
const mockVerify = vi.fn()
const mockSendEmail = vi.fn()

vi.mock('@/lib/data', () => ({
  getOrderByRef: mockGetOrderByRef,
  markOrderPaid: mockMarkOrderPaid,
}))
vi.mock('@/lib/order-email', () => ({ sendOrderConfirmation: mockSendEmail }))
vi.mock('@/lib/paystack', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/paystack')>()),
  verifyTransaction: mockVerify,
}))

const pending = { paystack_ref: 'ZO_1', total: 43500, status: 'pending' }

describe('confirmPayment', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.spyOn(console, 'error').mockImplementation(() => {})
    mockGetOrderByRef.mockResolvedValue(pending)
    mockMarkOrderPaid.mockResolvedValue({ order: { ...pending, status: 'paid' }, newlyPaid: true })
  })

  it('marks the order paid when Paystack confirms the exact amount', async () => {
    mockVerify.mockResolvedValue({ status: 'success', amount: 4350000, currency: 'NGN' })
    const { confirmPayment } = await import('@/lib/payments')
    const result = await confirmPayment('ZO_1')
    expect(result).toEqual({ ok: true, order: { ...pending, status: 'paid' } })
    expect(mockMarkOrderPaid).toHaveBeenCalledWith('ZO_1')
    expect(mockSendEmail).toHaveBeenCalledExactlyOnceWith({ ...pending, status: 'paid' })
  })

  it('does not email again when another request marked the order paid first', async () => {
    mockVerify.mockResolvedValue({ status: 'success', amount: 4350000, currency: 'NGN' })
    mockMarkOrderPaid.mockResolvedValue({ order: { ...pending, status: 'paid' }, newlyPaid: false })
    const { confirmPayment } = await import('@/lib/payments')
    expect((await confirmPayment('ZO_1')).ok).toBe(true)
    expect(mockSendEmail).not.toHaveBeenCalled()
  })

  it('accepts a payment that is short of stock and logs it', async () => {
    mockVerify.mockResolvedValue({ status: 'success', amount: 4350000, currency: 'NGN' })
    mockMarkOrderPaid.mockResolvedValue({ order: { ...pending, status: 'paid', stock_short: true }, newlyPaid: true })
    const { confirmPayment } = await import('@/lib/payments')
    expect(await confirmPayment('ZO_1')).toMatchObject({ ok: true, order: { stock_short: true } })
    expect(console.error).toHaveBeenCalledWith(expect.stringContaining('short of stock'))
  })

  it('refuses an underpayment', async () => {
    mockVerify.mockResolvedValue({ status: 'success', amount: 100, currency: 'NGN' })
    const { confirmPayment } = await import('@/lib/payments')
    expect(await confirmPayment('ZO_1')).toEqual({ ok: false, reason: 'amount_mismatch' })
    expect(mockMarkOrderPaid).not.toHaveBeenCalled()
    expect(mockSendEmail).not.toHaveBeenCalled()
  })

  it('refuses a different currency', async () => {
    mockVerify.mockResolvedValue({ status: 'success', amount: 4350000, currency: 'USD' })
    const { confirmPayment } = await import('@/lib/payments')
    expect(await confirmPayment('ZO_1')).toEqual({ ok: false, reason: 'amount_mismatch' })
  })

  it('refuses a transaction that did not succeed', async () => {
    mockVerify.mockResolvedValue({ status: 'abandoned', amount: 4350000, currency: 'NGN' })
    const { confirmPayment } = await import('@/lib/payments')
    expect(await confirmPayment('ZO_1')).toEqual({ ok: false, reason: 'not_paid' })
  })

  it('does not call Paystack again for an order already paid', async () => {
    mockGetOrderByRef.mockResolvedValue({ ...pending, status: 'paid' })
    const { confirmPayment } = await import('@/lib/payments')
    expect((await confirmPayment('ZO_1')).ok).toBe(true)
    expect(mockVerify).not.toHaveBeenCalled()
  })

  it('reports unknown references', async () => {
    mockGetOrderByRef.mockResolvedValue(null)
    const { confirmPayment } = await import('@/lib/payments')
    expect(await confirmPayment('nope')).toEqual({ ok: false, reason: 'not_found' })
  })
})

describe('isValidWebhookSignature', () => {
  it('accepts only bodies signed with the secret key', async () => {
    process.env.PAYSTACK_SECRET_KEY = 'sk_test_example'
    const { isValidWebhookSignature } = await import('@/lib/paystack')
    const body = '{"event":"charge.success"}'
    const good = createHmac('sha512', 'sk_test_example').update(body).digest('hex')
    expect(isValidWebhookSignature(body, good)).toBe(true)
    expect(isValidWebhookSignature(body + ' ', good)).toBe(false)
    expect(isValidWebhookSignature(body, 'bad')).toBe(false)
    expect(isValidWebhookSignature(body, null)).toBe(false)
  })
})
