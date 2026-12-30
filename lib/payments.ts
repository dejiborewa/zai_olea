// Server-only: confirms a payment with Paystack before an order counts as paid.
import { getOrderByRef, markOrderPaid } from '@/lib/data'
import { sendOrderConfirmation } from '@/lib/order-email'
import { verifyTransaction } from '@/lib/paystack'
import { toKobo } from '@/lib/pricing'
import type { Order } from '@/lib/types'

export type ConfirmResult =
  | { ok: true; order: Order }
  | { ok: false; reason: 'not_found' | 'not_paid' | 'amount_mismatch' }

/**
 * Marks an order paid only if Paystack says the transaction succeeded for
 * exactly the amount the server priced, in Naira. The browser's word that
 * it paid is never enough. The customer is emailed a receipt once, by whichever
 * caller marks the order paid first.
 */
export async function confirmPayment(reference: string): Promise<ConfirmResult> {
  const order = await getOrderByRef(reference)
  if (!order) return { ok: false, reason: 'not_found' }
  if (order.status !== 'pending') return { ok: true, order }

  const tx = await verifyTransaction(reference)
  if (tx.status !== 'success') return { ok: false, reason: 'not_paid' }

  if (tx.currency !== 'NGN' || tx.amount !== toKobo(order.total)) {
    console.error(
      `[payments] amount mismatch on ${reference}: expected ${toKobo(order.total)} NGN kobo, ` +
        `Paystack reports ${tx.amount} ${tx.currency}`
    )
    return { ok: false, reason: 'amount_mismatch' }
  }

  const { order: paid, newlyPaid } = await markOrderPaid(reference)
  if (!paid) return { ok: false, reason: 'not_found' }

  if (newlyPaid) {
    if (paid.stock_short) {
      console.error(`[payments] ${reference} is paid but short of stock: restock or refund`)
    }
    await sendOrderConfirmation(paid)
  }
  return { ok: true, order: paid }
}
