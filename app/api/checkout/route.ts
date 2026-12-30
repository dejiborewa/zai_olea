import { randomUUID } from 'node:crypto'
import { NextRequest, NextResponse } from 'next/server'
import { checkoutRequestSchema } from '@/lib/checkout-schema'
import { createPendingOrder, getProductsByIds } from '@/lib/data'
import { DELIVERY_STATE, STORE_PICKUP } from '@/lib/delivery'
import { PricingError, priceOrder, toKobo } from '@/lib/pricing'

/**
 * Starts a payment. The browser sends product ids, quantities, the delivery
 * area or pickup choice, and customer details; the server prices the order from the database,
 * saves it as 'pending' and returns the exact amount for Paystack to charge.
 */
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null)
  const parsed = checkoutRequestSchema.safeParse(body)
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? 'Invalid checkout details'
    return NextResponse.json({ error: message }, { status: 400 })
  }
  const { customer, items } = parsed.data

  try {
    const products = await getProductsByIds([...new Set(items.map((i) => i.id))])
    const priced = priceOrder(items, products, customer)

    const reference = `ZO_${Date.now()}_${randomUUID().slice(0, 8)}`
    await createPendingOrder({
      paystack_ref:     reference,
      customer_name:    customer.full_name,
      customer_email:   customer.email,
      customer_phone:   customer.phone,
      shipping_address: customer.method === 'pickup'
        ? `${STORE_PICKUP.location} (${STORE_PICKUP.hours})`
        : `${customer.address}, ${customer.city}, ${DELIVERY_STATE}`,
      items:            priced.items,
      subtotal:         priced.subtotal,
      delivery_fee:     priced.deliveryFee,
      delivery_region:  priced.deliveryRegion,
      total:            priced.total,
    })

    return NextResponse.json({
      reference,
      email:          customer.email,
      amount:         toKobo(priced.total),
      subtotal:       priced.subtotal,
      deliveryFee:    priced.deliveryFee,
      deliveryRegion: priced.deliveryRegion,
      total:          priced.total,
    })
  } catch (err) {
    if (err instanceof PricingError) {
      return NextResponse.json({ error: err.message }, { status: 422 })
    }
    console.error('[checkout] failed to start payment:', err)
    return NextResponse.json({ error: 'Could not start checkout. Please try again.' }, { status: 500 })
  }
}
