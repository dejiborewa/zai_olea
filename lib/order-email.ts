// Server-only: the receipt a customer gets once their payment is confirmed.
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { STORE_PICKUP, isStorePickup } from '@/lib/delivery'
import { renderTemplate } from '@/lib/email-template'
import { FROM, resend } from '@/lib/resend'
import type { Order } from '@/lib/types'
import { formatPrice } from '@/lib/utils'

// next.config.ts lists this folder so the file is included when deployed
const TEMPLATE = join(process.cwd(), 'emails', 'order-confirmation.html')

export async function orderConfirmationEmail(order: Order): Promise<{ subject: string; html: string }> {
  const pickup = isStorePickup(order.delivery_region)
  const fee = order.delivery_fee ?? 0

  const html = renderTemplate(
    await readFile(TEMPLATE, 'utf8'),
    {
      first_name: order.customer_name.trim().split(/\s+/)[0],
      reference: order.paystack_ref,
      delivery_label: pickup
        ? STORE_PICKUP.label
        : ['Delivery', order.delivery_region].filter(Boolean).join(' · '),
      delivery_fee: fee === 0 ? 'Free' : formatPrice(fee),
      total: formatPrice(order.total),
      year: String(new Date().getFullYear()),
    },
    {
      items: order.items.map((item) => ({
        name: item.name,
        quantity: String(item.quantity),
        price: formatPrice(item.price * item.quantity),
      })),
      stock_short: order.stock_short ? [{}] : [],
      delivery: pickup ? [] : [{ address: order.shipping_address }],
      pickup: pickup
        ? [{ location: STORE_PICKUP.location, hours: STORE_PICKUP.hours, notice: STORE_PICKUP.notice }]
        : [],
    }
  )

  return { subject: `Your Zai Olea order is confirmed (${order.paystack_ref})`, html }
}

/** How long a slow email may hold up the customer's confirmation page */
const SEND_TIMEOUT_MS = 8000

/** Never throws: the customer has paid, so a failed email must not fail the order */
export async function sendOrderConfirmation(order: Order): Promise<void> {
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    const { subject, html } = await orderConfirmationEmail(order)
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error('Timed out')), SEND_TIMEOUT_MS)
    })
    const sending = resend.emails.send(
      { from: FROM, to: order.customer_email, subject, html },
      { idempotencyKey: `order-confirmation/${order.paystack_ref}` }
    )
    const { error } = await Promise.race([sending, timeout])
    if (error) throw new Error(error.message)
  } catch (err) {
    console.error(`[order-email] confirmation for ${order.paystack_ref} was not sent:`, err)
  } finally {
    clearTimeout(timer)
  }
}
