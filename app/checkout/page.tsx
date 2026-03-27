'use client'

import { forwardRef, InputHTMLAttributes } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Link from 'next/link'
import { useCartStore } from '@/store/cart'
import { formatPrice } from '@/lib/utils'
import Button from '@/components/ui/Button'
import type { CheckoutFormData } from '@/lib/types'

const schema = z.object({
  full_name: z.string().min(2, 'Full name is required'),
  email: z.string().email('Valid email is required'),
  phone: z.string().min(10, 'Valid phone number is required'),
  address: z.string().min(5, 'Address is required'),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
})

const Field = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string }
>(({ label, error, ...props }, ref) => (
  <div className="flex flex-col gap-1">
    <label className="text-[10px] tracking-[0.2em] uppercase text-muted">
      {label}
    </label>
    <input
      ref={ref}
      className={`border bg-transparent px-4 py-2.5 text-sm focus:outline-none transition-colors ${
        error
          ? 'border-red-400'
          : 'border-border focus:border-foreground'
      }`}
      {...props}
    />
    {error && <p className="text-xs text-red-400">{error}</p>}
  </div>
))
Field.displayName = 'Field'

export default function CheckoutPage() {
  const router = useRouter()
  const { items, total, clearCart } = useCartStore()
  const cartTotal = total()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormData>({ resolver: zodResolver(schema) })

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <p className="text-sm text-muted mb-6">Your cart is empty.</p>
        <Link href="/shop">
          <Button variant="outline">Start Shopping</Button>
        </Link>
      </div>
    )
  }

  function onSubmit(formData: CheckoutFormData) {
    return new Promise<void>((resolve) => {
      const ref = `ZO_${Date.now()}`
      const handler = window.PaystackPop.setup({
        key: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY!,
        email: formData.email,
        amount: cartTotal * 100,
        currency: 'NGN',
        ref,
        metadata: {
          custom_fields: [
            { display_name: 'Customer Name', value: formData.full_name },
            { display_name: 'Phone', value: formData.phone },
          ],
        },
        onClose: () => resolve(),
        callback: async (response) => {
          const order = {
            paystack_ref: response.reference,
            customer_name: formData.full_name,
            customer_email: formData.email,
            customer_phone: formData.phone,
            shipping_address: `${formData.address}, ${formData.city}, ${formData.state}`,
            items,
            total: cartTotal,
            status: 'paid',
            created_at: new Date().toISOString(),
          }

          localStorage.setItem(
            `order_${response.reference}`,
            JSON.stringify(order)
          )

          try {
            await fetch('/api/orders', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(order),
            })
          } catch {
            // Non-blocking — order is saved locally
          }

          clearCart()
          router.push(`/order/${response.reference}`)
          resolve()
        },
      })
      handler.openIframe()
    })
  }

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-12">
      <h1 className="text-3xl font-light tracking-tight mb-10">Checkout</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-12">
        {/* Delivery form */}
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
          <p className="text-[10px] tracking-[0.2em] uppercase text-muted">
            Delivery Details
          </p>

          <Field
            label="Full Name"
            error={errors.full_name?.message}
            {...register('full_name')}
          />
          <Field
            label="Email"
            type="email"
            error={errors.email?.message}
            {...register('email')}
          />
          <Field
            label="Phone"
            type="tel"
            error={errors.phone?.message}
            {...register('phone')}
          />
          <Field
            label="Address"
            error={errors.address?.message}
            {...register('address')}
          />
          <div className="grid grid-cols-2 gap-4">
            <Field
              label="City"
              error={errors.city?.message}
              {...register('city')}
            />
            <Field
              label="State"
              error={errors.state?.message}
              {...register('state')}
            />
          </div>

          <Button
            type="submit"
            size="lg"
            className="w-full mt-2"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Processing...' : `Pay ${formatPrice(cartTotal)}`}
          </Button>
        </form>

        {/* Order summary */}
        <div>
          <p className="text-[10px] tracking-[0.2em] uppercase text-muted mb-6">
            Order Summary
          </p>
          <div className="divide-y divide-border">
            {items.map((item) => (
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
          <div className="flex justify-between font-medium text-sm pt-4 mt-4 border-t border-border">
            <span>Total</span>
            <span>{formatPrice(cartTotal)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
