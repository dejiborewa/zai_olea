'use client'

import { InputHTMLAttributes, Suspense, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Link from 'next/link'
import Image from 'next/image'
import { useCartStore } from '@/store/cart'
import { formatPrice } from '@/lib/utils'
import Button from '@/components/ui/Button'
import PhoneField from '@/components/ui/PhoneField'
import SelectField from '@/components/ui/SelectField'
import ConfirmLeaveModal from '@/components/ui/ConfirmLeaveModal'
import { createBrowserSupabaseClient } from '@/lib/supabase'
import { NIGERIA_STATE_NAMES, NIGERIA_STATES } from '@/lib/nigeria'
import { useConfirmLeave } from '@/hooks/useConfirmLeave'
import type { CheckoutFormData } from '@/lib/types'

function loadPaystack(): Promise<void> {
  return new Promise((resolve) => {
    if (window.PaystackPop) return resolve()
    const existing = document.querySelector('script[src*="paystack"]')
    if (existing) {
      existing.addEventListener('load', () => resolve())
      return
    }
    const script = document.createElement('script')
    script.src = 'https://js.paystack.co/v1/inline.js'
    script.onload = () => resolve()
    document.body.appendChild(script)
  })
}

const schema = z.object({
  full_name:        z.string().min(2, 'Full name is required'),
  email:            z.string().email('Valid email is required'),
  phone:            z.string().min(7, 'Valid phone number is required'),
  address:          z.string().min(5, 'Address is required'),
  city:             z.string().min(2, 'City is required'),
  state:            z.string().min(2, 'State is required'),
})

function ValidDot() {
  return (
    <span
      className="absolute right-3 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-tertiary transition-opacity duration-200"
      aria-hidden="true"
    />
  )
}

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  error?: string
  valid?: boolean
}

function Field({ label, error, valid, className, ...props }: FieldProps) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-[10px] tracking-[0.2em] uppercase text-muted">
        {label}
      </label>
      <div className="relative">
        <input
          className={`w-full border bg-transparent px-4 py-2.5 pr-8 text-sm focus:outline-none transition-colors ${
            error ? 'border-red-400' : 'border-border focus:border-foreground'
          } ${className ?? ''}`}
          {...props}
        />
        {valid && !error && <ValidDot />}
      </div>
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  )
}

function MemberCheckoutContent() {
  const router = useRouter()
  const { items, total, clearCart } = useCartStore()
  const cartTotal = total()
  const [sessionEmail, setSessionEmail] = useState<string | null>(null)

  useEffect(() => {
    createBrowserSupabaseClient()
      .auth.getUser()
      .then(({ data }) => {
        if (data.user?.email) setSessionEmail(data.user.email)
      })
  }, [])

  const {
    register,
    handleSubmit,
    control,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormData>({ resolver: zodResolver(schema) })

  const watched = watch()
  const isDirty = Object.values(watched).some((v) => v && v !== '+234 ')
  const { open: confirmOpen, onStay, onLeave } = useConfirmLeave(isDirty)

  const selectedState = watched.state
  useEffect(() => { setValue('city', '') }, [selectedState, setValue])

  useEffect(() => {
    if (sessionEmail) setValue('email', sessionEmail)
  }, [sessionEmail, setValue])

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

  async function onSubmit(formData: CheckoutFormData) {
    await loadPaystack()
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
            { display_name: 'Phone',         value: formData.phone },
          ],
        },
        onClose: () => resolve(),
        callback: (response) => {
          const order = {
            paystack_ref:     response.reference,
            customer_name:    formData.full_name,
            customer_email:   formData.email,
            customer_phone:   formData.phone,
            shipping_address: `${formData.address}, ${formData.city}, ${formData.state}`,
            items,
            total:            cartTotal,
            status:           'paid',
            created_at:       new Date().toISOString(),
          }

          localStorage.setItem(`order_${response.reference}`, JSON.stringify(order))

          // Non-blocking — order is saved locally first
          fetch('/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(order),
          }).catch(() => {})

          clearCart()
          router.push(`/order/${response.reference}`)
          resolve()
        },
      })
      handler.openIframe()
    })
  }

  return (
    <>
    <ConfirmLeaveModal open={confirmOpen} onStay={onStay} onLeave={onLeave} />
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
            valid={schema.shape.full_name.safeParse(watched.full_name).success}
            {...register('full_name')}
          />
          <Field
            label="Email"
            type="email"
            error={errors.email?.message}
            valid={schema.shape.email.safeParse(watched.email).success}
            readOnly={!!sessionEmail}
            className={sessionEmail ? 'opacity-60 cursor-not-allowed' : ''}
            {...register('email')}
          />
          <Controller
            name="phone"
            control={control}
            defaultValue="+234 "
            render={({ field }) => (
              <PhoneField
                label="Phone"
                error={errors.phone?.message}
                valid={schema.shape.phone.safeParse(field.value).success}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
              />
            )}
          />
          <Field
            label="Address"
            error={errors.address?.message}
            valid={schema.shape.address.safeParse(watched.address).success}
            {...register('address')}
          />
          <Controller
            name="state"
            control={control}
            defaultValue=""
            render={({ field }) => (
              <SelectField
                label="State"
                placeholder="Select state"
                options={NIGERIA_STATE_NAMES}
                error={errors.state?.message}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
              />
            )}
          />
          <Controller
            name="city"
            control={control}
            defaultValue=""
            render={({ field }) => (
              <SelectField
                label="City"
                placeholder={watched.state ? 'Select city' : 'Select a state first'}
                options={watched.state ? (NIGERIA_STATES[watched.state] ?? []) : []}
                disabled={!watched.state}
                error={errors.city?.message}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
              />
            )}
          />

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
              <div key={item.id} className="flex items-center gap-4 py-4">
                <div className="relative w-16 h-16 shrink-0 bg-secondary overflow-hidden">
                  {item.image ? (
                    <Image
                      src={`https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/w_128,q_auto,f_auto/${item.image}`}
                      alt={item.name}
                      fill
                      className="object-cover"
                      sizes="64px"
                    />
                  ) : (
                    <div className="w-full h-full bg-secondary" />
                  )}
                  {item.quantity > 1 && (
                    <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-primary text-background text-[10px] flex items-center justify-center font-medium">
                      {item.quantity}
                    </span>
                  )}
                </div>
                <div className="flex flex-1 justify-between gap-2 text-sm">
                  <div className="flex flex-col gap-0.5">
                    <span className="font-medium leading-snug">{item.name}</span>
                    <span className="text-xs text-muted">{item.size}</span>
                  </div>
                  <span className="shrink-0">{formatPrice(item.price * item.quantity)}</span>
                </div>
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
    </>
  )
}

export default function CheckoutPage() {
  return (
    <Suspense>
      <MemberCheckoutContent />
    </Suspense>
  )
}
