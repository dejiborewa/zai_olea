'use client'

import type { CartItem, CheckoutFormData, Order } from '@/lib/types'

function loadPaystack(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.PaystackPop) return resolve()
    const existing = document.querySelector('script[src*="paystack"]')
    if (existing) {
      existing.addEventListener('load', () => resolve())
      return
    }
    const script = document.createElement('script')
    script.src = 'https://js.paystack.co/v1/inline.js'
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Could not load Paystack. Check your connection and try again.'))
    document.body.appendChild(script)
  })
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(json.error ?? 'Something went wrong. Please try again.')
  return json as T
}

interface StartResponse {
  reference: string
  email: string
  /** In kobo, priced by the server */
  amount: number
  deliveryRegion: string
}

export type CheckoutOutcome =
  | { status: 'paid'; order: Order }
  | { status: 'closed' }

/**
 * Runs a payment end to end:
 * 1. the server prices the cart and creates a pending order
 * 2. Paystack charges the amount the server returned
 * 3. the server confirms with Paystack before the order counts as paid
 *
 * Throws with a message to show the customer if any step fails.
 */
export async function payForCart(items: CartItem[], customer: CheckoutFormData): Promise<CheckoutOutcome> {
  const start = await postJson<StartResponse>('/api/checkout', {
    customer,
    items: items.map((i) => ({ id: i.id, quantity: i.quantity })),
  })

  await loadPaystack()

  const reference = await new Promise<string | null>((resolve) => {
    const handler = window.PaystackPop.setup({
      key: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY!,
      email: start.email,
      amount: start.amount,
      currency: 'NGN',
      ref: start.reference,
      metadata: {
        custom_fields: [
          { display_name: 'Customer Name', value: customer.full_name },
          { display_name: 'Phone',         value: customer.phone },
          { display_name: 'Delivery',      value: customer.method === 'pickup' ? start.deliveryRegion : `${customer.city} (${start.deliveryRegion})` },
        ],
      },
      onClose: () => resolve(null),
      // Paystack's v1 inline script rejects async callbacks: keep this synchronous
      callback: (response) => resolve(response.reference),
    })
    handler.openIframe()
  })

  if (!reference) return { status: 'closed' }

  const { order } = await postJson<{ order: Order }>('/api/checkout/verify', { reference })
  return { status: 'paid', order }
}
