'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { formatPrice } from '@/lib/utils'
import { STORE_PICKUP, isStorePickup } from '@/lib/delivery'
import type { Order } from '@/lib/types'
import Button from '@/components/ui/Button'

export default function OrderConfirmationPage() {
  const { ref } = useParams<{ ref: string }>()
  const [order, setOrder] = useState<Order | null>(null)

  useEffect(() => {
    const stored = localStorage.getItem(`order_${ref}`)
    if (stored) setOrder(JSON.parse(stored))
  }, [ref])

  if (!order) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <p className="text-sm text-muted">Order not found.</p>
      </div>
    )
  }

  const pickup = isStorePickup(order.delivery_region)

  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 py-16 text-center">
      <p className="text-[10px] tracking-[0.4em] uppercase text-muted mb-4">
        Order Confirmed
      </p>
      <h1 className="text-4xl font-light tracking-tight mb-6">
        Thank you, {order.customer_name.split(' ')[0]}.
      </h1>
      <p className="text-sm text-muted mb-10 leading-relaxed">
        Your payment was successful. We&apos;ll send a confirmation to{' '}
        <span className="text-foreground">{order.customer_email}</span>.
      </p>

      {order.stock_short && (
        <p role="status" className="bg-secondary px-4 py-3 text-sm mb-10">
          We&apos;re checking stock for part of your order and will contact you shortly.
        </p>
      )}

      <div className="border border-border p-6 text-left mb-10">
        <p className="text-[10px] tracking-[0.2em] uppercase text-muted mb-4">
          Order Summary &middot; {order.paystack_ref}
        </p>
        <div className="divide-y divide-border">
          {order.items.map((item) => (
            <div
              key={item.id}
              className="flex justify-between py-3 text-sm"
            >
              <span>
                {item.name}{' '}
                <span className="text-muted">&times; {item.quantity}</span>
              </span>
              <span>{formatPrice(item.price * item.quantity)}</span>
            </div>
          ))}
        </div>
        {order.delivery_fee != null && (
          <div className="flex justify-between text-sm pt-3 mt-1 border-t border-border">
            <span className="text-muted">
              {pickup ? STORE_PICKUP.label : 'Delivery'}
              {order.delivery_region && !pickup && <span className="text-xs"> &middot; {order.delivery_region}</span>}
            </span>
            <span>{order.delivery_fee === 0 ? 'Free' : formatPrice(order.delivery_fee)}</span>
          </div>
        )}
        <div className="flex justify-between font-medium text-sm pt-4 mt-4 border-t border-border">
          <span>Total Paid</span>
          <span>{formatPrice(order.total)}</span>
        </div>
        <p className="text-xs text-muted mt-4">
          {pickup ? 'Collect from' : 'Shipping to'}: {order.shipping_address}
        </p>
        {pickup && <p className="text-xs text-muted mt-1">{STORE_PICKUP.notice}</p>}
      </div>

      <Link href="/shop">
        <Button variant="outline">Continue Shopping</Button>
      </Link>
    </div>
  )
}
