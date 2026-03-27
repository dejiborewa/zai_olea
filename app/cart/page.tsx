'use client'

import Link from 'next/link'
import { useCartStore } from '@/store/cart'
import { formatPrice } from '@/lib/utils'
import Button from '@/components/ui/Button'

export default function CartPage() {
  const { items, removeItem, updateQuantity, total } = useCartStore()
  const cartTotal = total()

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <p className="text-sm text-muted mb-6">Your cart is empty.</p>
        <Link href="/shop">
          <Button variant="outline">Continue Shopping</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12">
      <h1 className="text-3xl font-light tracking-tight mb-10">Your Cart</h1>

      <div className="divide-y divide-border">
        {items.map((item) => (
          <div key={item.id} className="flex gap-6 py-6">
            <div className="w-20 h-20 bg-secondary shrink-0" />
            <div className="flex flex-1 flex-col gap-1">
              <h3 className="text-sm font-medium">{item.name}</h3>
              <p className="text-xs text-muted">{item.size}</p>
              <p className="text-sm">{formatPrice(item.price)}</p>
            </div>
            <div className="flex flex-col items-end justify-between">
              <button
                onClick={() => removeItem(item.id)}
                className="text-xs text-muted hover:text-foreground transition-colors"
              >
                Remove
              </button>
              <div className="flex items-center border border-border">
                <button
                  onClick={() => updateQuantity(item.id, item.quantity - 1)}
                  className="px-2 py-1 text-sm hover:bg-secondary transition-colors"
                >
                  &minus;
                </button>
                <span className="px-3 py-1 text-sm">{item.quantity}</span>
                <button
                  onClick={() => updateQuantity(item.id, item.quantity + 1)}
                  className="px-2 py-1 text-sm hover:bg-secondary transition-colors"
                >
                  +
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 flex flex-col gap-3 border-t border-border pt-8">
        <div className="flex justify-between text-sm">
          <span className="text-muted">Subtotal</span>
          <span>{formatPrice(cartTotal)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted">Shipping</span>
          <span className="text-muted">Calculated at checkout</span>
        </div>
        <div className="flex justify-between font-medium pt-2 border-t border-border">
          <span>Total</span>
          <span>{formatPrice(cartTotal)}</span>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mt-4">
          <Link href="/shop" className="flex-1">
            <Button variant="outline" className="w-full">
              Continue Shopping
            </Button>
          </Link>
          <Link href="/checkout" className="flex-1">
            <Button className="w-full">Checkout</Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
