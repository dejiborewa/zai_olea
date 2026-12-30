import type { UseFormRegisterReturn } from 'react-hook-form'
import { STORE_PICKUP } from '@/lib/delivery'

const OPTIONS = [
  { value: 'delivery', title: 'Delivery', detail: 'Lagos only' },
  { value: 'pickup', title: 'Store Pickup', detail: 'Free' },
] as const

interface Props {
  /** Result of react-hook-form's register('method') */
  field: UseFormRegisterReturn
  isPickup: boolean
}

/** Delivery or store pickup, with the pickup address and hours once chosen */
export default function FulfilmentPicker({ field, isPickup }: Props) {
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="text-[10px] tracking-[0.2em] uppercase text-muted mb-2">
        How would you like to get your order?
      </legend>
      <div className="grid grid-cols-2 gap-3">
        {OPTIONS.map((option) => (
          <label
            key={option.value}
            className="flex items-start gap-3 border border-border px-4 py-3 text-sm cursor-pointer transition-colors has-[:checked]:border-foreground focus-within:border-foreground"
          >
            <input type="radio" value={option.value} className="mt-1 accent-foreground" {...field} />
            <span className="flex flex-col">
              <span>{option.title}</span>
              <span className="text-xs text-muted">{option.detail}</span>
            </span>
          </label>
        ))}
      </div>
      {isPickup && (
        <div className="bg-secondary px-4 py-3 text-sm">
          <p>{STORE_PICKUP.location}</p>
          <p className="text-xs text-muted mt-0.5">Pickup hours: {STORE_PICKUP.hours}</p>
          <p className="text-xs text-muted mt-2">{STORE_PICKUP.notice}</p>
        </div>
      )}
    </fieldset>
  )
}
