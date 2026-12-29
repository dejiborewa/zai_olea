import { formatPrice } from '@/lib/utils'
import type { DeliveryQuote } from '@/lib/delivery'

interface Props {
  subtotal: number
  quote: DeliveryQuote | null
  /** Hint shown in place of the fee until a quote is available */
  pendingHint: string
}

export default function DeliveryTotals({ subtotal, quote, pendingHint }: Props) {
  return (
    <div className="flex flex-col gap-2 text-sm pt-4 mt-4 border-t border-border">
      <div className="flex justify-between">
        <span className="text-muted">Subtotal</span>
        <span>{formatPrice(subtotal)}</span>
      </div>
      <div className="flex justify-between gap-4">
        <span className="text-muted">
          Delivery
          {quote && <span className="text-xs"> &middot; {quote.label}</span>}
        </span>
        {quote ? (
          <span>{formatPrice(quote.fee)}</span>
        ) : (
          <span className="text-xs text-muted text-right">{pendingHint}</span>
        )}
      </div>
      <div className="flex justify-between font-medium pt-2 mt-1 border-t border-border">
        <span>Total</span>
        <span>{formatPrice(subtotal + (quote?.fee ?? 0))}</span>
      </div>
      {quote && (
        <p className="text-[11px] text-muted">Delivery fees are estimates for your area.</p>
      )}
    </div>
  )
}
