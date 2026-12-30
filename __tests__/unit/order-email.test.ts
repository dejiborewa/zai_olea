// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Order } from '@/lib/types'

const mockSend = vi.hoisted(() => vi.fn())
vi.mock('@/lib/resend', () => ({ FROM: 'Zai Olea <test@example.com>', resend: { emails: { send: mockSend } } }))

import { orderConfirmationEmail, sendOrderConfirmation } from '@/lib/order-email'
import { renderTemplate } from '@/lib/email-template'

const item = (name: string, price: number, quantity: number) => ({
  id: name, name, price, quantity, image: '', slug: name, size: '100ml',
})
const order: Order = {
  customer_name: 'Jane Doe', customer_email: 'jane@example.com', customer_phone: '+234 8012345678',
  shipping_address: '1 Herbert Macaulay Way, Yaba, Lagos',
  items: [item('Oud Incense', 30000, 2), item('Signature Body Oil', 12000, 1)],
  delivery_fee: 5000, delivery_region: 'Yaba – Surulere', total: 77000, status: 'paid', paystack_ref: 'ZO_1',
}

describe('orderConfirmationEmail', () => {
  it('lists the items, delivery and total', async () => {
    const { subject, html } = await orderConfirmationEmail(order)
    expect(subject).toBe('Your Zai Olea order is confirmed (ZO_1)')
    expect(html).toContain('Thank you, Jane.')
    expect(html).toMatch(/Oud Incense[\s\S]*2<\/span>[\s\S]*60,000[\s\S]*Signature Body Oil[\s\S]*12,000/)
    expect(html).toContain('Delivery · Yaba – Surulere')
    expect(html).toContain('77,000')
    expect(html).toContain('1 Herbert Macaulay Way, Yaba, Lagos')
    expect(html).toContain('Delivery takes 2&ndash;3 working days')
    expect(html).not.toMatch(/Collect from|checking stock/)
  })

  it('leaves no placeholders or editing notes behind', async () => {
    const { html } = await orderConfirmationEmail(order)
    expect(html).not.toMatch(/\{\{|\}\}|<!--/)
    expect(html).toMatch(/^<!DOCTYPE html>/)
  })

  it('shows pickup details instead of an address', async () => {
    const { html } = await orderConfirmationEmail({
      ...order, delivery_fee: 0, delivery_region: 'Store pickup', shipping_address: 'saved address',
    })
    expect(html).toContain('AP Filling Station, Ojodu')
    expect(html).toContain('Weekdays, 10 AM – 4 PM')
    expect(html).toContain('call you when your order is ready')
    expect(html).toContain('Free')
    expect(html).not.toMatch(/Delivering to|saved address|Delivery takes/)
  })

  it('mentions a stock shortage', async () => {
    const { html } = await orderConfirmationEmail({ ...order, stock_short: true })
    expect(html).toContain('checking stock for part of your order')
  })

  it('treats what the customer typed as text, not HTML or template code', async () => {
    const { html } = await orderConfirmationEmail({
      ...order, customer_name: '<script>x</script>', shipping_address: '{{total}} <a href="//bad">$& $1</a>',
    })
    expect(html).not.toMatch(/<script>|<a href="\/\/bad/)
    expect(html).toContain('{{total}} &lt;a href=&quot;//bad&quot;&gt;$&amp; $1&lt;/a&gt;')
  })
})

describe('renderTemplate', () => {
  it('fails on a misspelled placeholder instead of emailing it', () => {
    expect(() => renderTemplate('{{totl}}', { total: '1' }, {})).toThrow('totl')
  })
})

describe('sendOrderConfirmation', () => {
  beforeEach(() => {
    mockSend.mockReset()
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })
  afterEach(() => vi.useRealTimers())

  it('sends to the customer, with a key that prevents duplicates', async () => {
    mockSend.mockResolvedValue({ error: null })
    await sendOrderConfirmation(order)
    expect(mockSend).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ to: 'jane@example.com', from: 'Zai Olea <test@example.com>' }),
      { idempotencyKey: 'order-confirmation/ZO_1' }
    )
    expect(console.error).not.toHaveBeenCalled()
  })

  it.each([
    ['is refused', () => mockSend.mockResolvedValue({ error: { message: 'Domain not verified' } })],
    ['throws', () => mockSend.mockRejectedValue(new Error('offline'))],
  ])('logs and carries on when sending %s', async (_name, arrange) => {
    arrange()
    await expect(sendOrderConfirmation(order)).resolves.toBeUndefined()
    expect(console.error).toHaveBeenCalledWith(expect.stringContaining('ZO_1'), expect.any(Error))
  })

  it('stops waiting for a send that hangs', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    mockSend.mockReturnValue(new Promise(() => {}))
    const done = sendOrderConfirmation(order)
    // The template is read from disk first, which fake timers don't control
    while (mockSend.mock.calls.length === 0) await new Promise((r) => setImmediate(r))
    await vi.advanceTimersByTimeAsync(8000)
    await expect(done).resolves.toBeUndefined()
    expect(console.error).toHaveBeenCalled()
  })
})
