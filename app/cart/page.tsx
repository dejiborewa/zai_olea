'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useCartStore } from '@/store/cart'
import { formatPrice } from '@/lib/utils'
import Button from '@/components/ui/Button'
import { createBrowserSupabaseClient } from '@/lib/supabase'

const SESSION_DURATION_MS = 30 * 60 * 1000

export default function CartPage() {
  const router = useRouter()
  const { items, removeItem, updateQuantity, total } = useCartStore()
  const cartTotal = total()
  const [isSignedIn, setIsSignedIn] = useState(false)

  useEffect(() => {
    createBrowserSupabaseClient()
      .auth.getUser()
      .then(({ data }) => setIsSignedIn(!!data.user))
  }, [])

  function startGuestCheckout() {
    const token = crypto.randomUUID()
    sessionStorage.setItem(
      `guest_checkout_${token}`,
      JSON.stringify({ exp: Date.now() + SESSION_DURATION_MS })
    )
    router.push(`/checkout/${token}`)
  }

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
            <div className="relative w-20 h-20 bg-secondary shrink-0 overflow-hidden">
              {item.image && (
                <Image
                  src={`https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/w_160,q_auto,f_auto/${item.image}`}
                  alt={item.name}
                  fill
                  className="object-cover"
                  sizes="80px"
                />
              )}
            </div>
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

        <Link href="/shop" className="text-xs text-muted underline underline-offset-2 hover:text-foreground transition-colors text-center mt-1">
          Continue Shopping
        </Link>

        <div className="flex flex-col gap-3 mt-2">
          {!isSignedIn && (
            <p className="text-[10px] tracking-[0.2em] uppercase text-muted text-center">
              How would you like to proceed?
            </p>
          )}
          <div className="flex flex-col sm:flex-row gap-3">
            {!isSignedIn && (
              <Button
                variant="outline"
                onClick={startGuestCheckout}
                className="flex-1 w-full flex-col gap-0.5 py-4 normal-case tracking-normal"
              >
                <span className="text-xs tracking-[0.15em] uppercase">Guest Checkout</span>
                <span className="text-[10px] text-muted font-normal normal-case tracking-normal">No account needed</span>
              </Button>
            )}
            <Link href={isSignedIn ? '/checkout' : '/login?next=/checkout'} className="flex-1">
              <Button className="w-full flex-col gap-0.5 py-4 normal-case tracking-normal">
                <span className="text-xs tracking-[0.15em] uppercase">
                  {isSignedIn ? 'Checkout' : 'Member Checkout'}
                </span>
                {!isSignedIn && (
                  <span className="text-[10px] text-background/70 font-normal normal-case tracking-normal">Sign in to track orders</span>
                )}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
