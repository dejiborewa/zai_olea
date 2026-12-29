import { NextRequest, NextResponse } from 'next/server'
import { isValidWebhookSignature } from '@/lib/paystack'
import { confirmPayment } from '@/lib/payments'

/**
 * Paystack calls this when a charge succeeds, so an order is confirmed even
 * if the customer closes the tab before the browser calls /verify.
 * Set the webhook URL in the Paystack dashboard: Settings → API Keys & Webhooks.
 */
export async function POST(req: NextRequest) {
  const raw = await req.text()
  if (!isValidWebhookSignature(raw, req.headers.get('x-paystack-signature'))) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
  }

  const event = JSON.parse(raw) as { event?: string; data?: { reference?: string } }
  if (event.event === 'charge.success' && event.data?.reference) {
    try {
      // Verify again with Paystack's API rather than trusting the payload's amount
      const result = await confirmPayment(event.data.reference)
      if (!result.ok) console.error(`[paystack/webhook] ${event.data.reference}: ${result.reason}`)
    } catch (err) {
      console.error('[paystack/webhook] failed:', err)
      // A non-2xx makes Paystack retry later
      return NextResponse.json({ error: 'Temporary failure' }, { status: 500 })
    }
  }

  return NextResponse.json({ received: true })
}
