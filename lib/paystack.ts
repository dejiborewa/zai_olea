// Server-only Paystack API access. Never import from Client Components:
// it reads the secret key.
import { createHmac, timingSafeEqual } from 'node:crypto'

function secretKey(): string {
  const key = process.env.PAYSTACK_SECRET_KEY
  if (!key) {
    throw new Error('Paystack is not configured. Set PAYSTACK_SECRET_KEY in .env.local')
  }
  return key
}

export interface PaystackTransaction {
  reference: string
  /** 'success', 'failed', 'abandoned', … */
  status: string
  /** In kobo */
  amount: number
  currency: string
}

/** Asks Paystack what actually happened to a transaction */
export async function verifyTransaction(reference: string): Promise<PaystackTransaction> {
  const res = await fetch(
    `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
    {
      headers: { Authorization: `Bearer ${secretKey()}` },
      cache: 'no-store',
    }
  )
  const body = await res.json().catch(() => null)
  if (!res.ok || !body?.status || !body.data) {
    throw new Error(`Paystack verify failed (${res.status}): ${body?.message ?? 'no response body'}`)
  }
  const { status, amount, currency } = body.data
  return { reference, status, amount, currency }
}

/** Checks the x-paystack-signature header on a webhook */
export function isValidWebhookSignature(rawBody: string, signature: string | null): boolean {
  if (!signature) return false
  const expected = createHmac('sha512', secretKey()).update(rawBody).digest('hex')
  const a = Buffer.from(expected)
  const b = Buffer.from(signature)
  return a.length === b.length && timingSafeEqual(a, b)
}
