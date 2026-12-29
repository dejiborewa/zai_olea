import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { confirmPayment } from '@/lib/payments'

const bodySchema = z.object({ reference: z.string().min(1).max(100) })

const MESSAGES = {
  not_found:       'We could not find this order.',
  not_paid:        'Paystack has not confirmed this payment.',
  amount_mismatch: 'The amount paid does not match your order. Please contact us.',
} as const

/** Called by the browser after Paystack's popup reports success */
export async function POST(req: NextRequest) {
  const parsed = bodySchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json({ error: 'Missing payment reference' }, { status: 400 })
  }

  try {
    const result = await confirmPayment(parsed.data.reference)
    if (!result.ok) {
      const status = result.reason === 'not_found' ? 404 : 402
      return NextResponse.json({ error: MESSAGES[result.reason], reason: result.reason }, { status })
    }
    return NextResponse.json({ order: result.order })
  } catch (err) {
    console.error('[checkout/verify] failed:', err)
    return NextResponse.json(
      { error: 'We could not confirm your payment yet. If you were charged, your order will update shortly.' },
      { status: 502 }
    )
  }
}
