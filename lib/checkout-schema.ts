import { z } from 'zod'
import { LAGOS_AREAS } from '@/lib/delivery'

/** Every field on the checkout form, as needed for a delivery */
export const deliveryFormSchema = z.object({
  method:    z.literal('delivery'),
  full_name: z.string().trim().min(2, 'Full name is required'),
  email:     z.string().trim().email('Valid email is required'),
  phone:     z.string().trim().min(7, 'Valid phone number is required'),
  address:   z.string().trim().min(5, 'Address is required'),
  city:      z
    .string()
    .min(2, 'Please select your delivery area')
    .refine((area) => LAGOS_AREAS.includes(area), 'We don’t deliver to that area yet'),
})

/** Pickup needs no address: anything typed before switching is dropped */
const pickupFormSchema = deliveryFormSchema.extend({
  method:  z.literal('pickup'),
  address: z.string().transform(() => ''),
  city:    z.string().transform(() => ''),
})

/** The checkout form, validated in the browser and again on the server */
export const checkoutFormSchema = z.discriminatedUnion('method', [
  deliveryFormSchema,
  pickupFormSchema,
])

/**
 * What the browser sends to start a payment: product ids and quantities only.
 * Prices are never taken from the browser; the server looks them up.
 */
export const checkoutRequestSchema = z.object({
  customer: checkoutFormSchema,
  items: z
    .array(
      z.object({
        id:       z.string().uuid(),
        quantity: z.number().int().min(1).max(50),
      })
    )
    .min(1, 'Your cart is empty')
    .max(50),
})

export type CheckoutRequest = z.infer<typeof checkoutRequestSchema>
