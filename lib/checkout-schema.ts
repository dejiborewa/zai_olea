import { z } from 'zod'
import { LAGOS_AREAS } from '@/lib/delivery'

/** The delivery form, validated in the browser and again on the server */
export const checkoutFormSchema = z.object({
  full_name: z.string().trim().min(2, 'Full name is required'),
  email:     z.string().trim().email('Valid email is required'),
  phone:     z.string().trim().min(7, 'Valid phone number is required'),
  address:   z.string().trim().min(5, 'Address is required'),
  city:      z
    .string()
    .min(2, 'Please select your delivery area')
    .refine((area) => LAGOS_AREAS.includes(area), 'We don’t deliver to that area yet'),
})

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
