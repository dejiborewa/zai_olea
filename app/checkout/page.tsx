'use client'

import { InputHTMLAttributes, Suspense, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import Link from 'next/link'
import SkeletonImage from '@/components/SkeletonImage'
import { useCartStore } from '@/store/cart'
import { formatPrice } from '@/lib/utils'
import Button from '@/components/ui/Button'
import PhoneField from '@/components/ui/PhoneField'
import SelectField from '@/components/ui/SelectField'
import ConfirmLeaveModal from '@/components/ui/ConfirmLeaveModal'
import { authClient } from '@/lib/auth-client'
import { LAGOS_AREAS, getFulfilmentQuote } from '@/lib/delivery'
import { checkoutFormSchema, deliveryFormSchema } from '@/lib/checkout-schema'
import { payForCart } from '@/lib/checkout-client'
import DeliveryTotals from '@/components/DeliveryTotals'
import FulfilmentPicker from '@/components/FulfilmentPicker'
import { useConfirmLeave } from '@/hooks/useConfirmLeave'
import type { CheckoutFormData } from '@/lib/types'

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
    authClient.getSession().then(({ data }) => {
      if (data?.user?.email) setSessionEmail(data.user.email)
    })
  }, [])

  const {
    register,
    handleSubmit,
    control,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: { method: 'delivery', address: '', city: '' },
  })

  const watched = watch()
  const isPickup = watched.method === 'pickup'
  const isDirty = Object.entries(watched).some(([k, v]) => k !== 'method' && v && v !== '+234 ')
  const { open: confirmOpen, onStay, onLeave } = useConfirmLeave(isDirty)

  const deliveryQuote = getFulfilmentQuote(watched)
  const [paymentError, setPaymentError] = useState<string | null>(null)
  const grandTotal = cartTotal + (deliveryQuote?.fee ?? 0)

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
    setPaymentError(null)
    try {
      const outcome = await payForCart(items, formData)
      if (outcome.status === 'closed') return
      // The confirmation page reads the server-confirmed order from here
      localStorage.setItem(`order_${outcome.order.paystack_ref}`, JSON.stringify(outcome.order))
      clearCart()
      router.push(`/order/${outcome.order.paystack_ref}`)
    } catch (err) {
      setPaymentError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
    }
  }

  return (
    <>
    <ConfirmLeaveModal open={confirmOpen} onStay={onStay} onLeave={onLeave} />
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-12">
      <h1 className="text-3xl font-light tracking-tight mb-10">Checkout</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-12">
        {/* Delivery form */}
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
          <FulfilmentPicker field={register('method')} isPickup={isPickup} />

          <p className="text-[10px] tracking-[0.2em] uppercase text-muted">
            Your Details
          </p>

          <Field
            label="Full Name"
            error={errors.full_name?.message}
            valid={deliveryFormSchema.shape.full_name.safeParse(watched.full_name).success}
            {...register('full_name')}
          />
          <Field
            label="Email"
            type="email"
            error={errors.email?.message}
            valid={deliveryFormSchema.shape.email.safeParse(watched.email).success}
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
                valid={deliveryFormSchema.shape.phone.safeParse(field.value).success}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
              />
            )}
          />
          {!isPickup && (
            <>
              <Field
                label="Address"
                error={errors.address?.message}
                valid={deliveryFormSchema.shape.address.safeParse(watched.address).success}
                {...register('address')}
              />
              <Controller
                name="city"
                control={control}
                defaultValue=""
                render={({ field }) => (
                  <SelectField
                    label="Delivery Area (Lagos only)"
                    placeholder="Select your area"
                    options={LAGOS_AREAS}
                    error={errors.city?.message}
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                  />
                )}
              />
            </>
          )}

          <Button
            type="submit"
            size="lg"
            className="w-full mt-2"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Processing...' : `Pay ${formatPrice(grandTotal)}`}
          </Button>
          {paymentError && (
            <p role="alert" className="text-xs text-red-400">{paymentError}</p>
          )}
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
                    <SkeletonImage
                      src={`https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/w_128,q_auto,f_auto/${item.image}`}
                      alt={item.name}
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
          <DeliveryTotals
            subtotal={cartTotal}
            quote={deliveryQuote}
            pendingHint="Select your area"
          />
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
