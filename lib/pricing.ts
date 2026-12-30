import { getFulfilmentQuote, type FulfilmentMethod } from '@/lib/delivery'
import type { CartItem, Product } from '@/lib/types'

export class PricingError extends Error {}

export interface PricedOrder {
  /** Line items rebuilt from the database: names and prices are not the browser's */
  items: CartItem[]
  subtotal: number
  deliveryFee: number
  deliveryRegion: string
  total: number
}

/**
 * Works out what an order costs, using only trusted prices, and refuses it
 * if there isn't enough stock.
 *
 * `products` must come from the database. Quantities and the delivery
 * or pickup choice come from the browser, but they only select things; they never set a price.
 */
export function priceOrder(
  lines: { id: string; quantity: number }[],
  products: Product[],
  fulfilment: { method: FulfilmentMethod; city: string }
): PricedOrder {
  const byId = new Map(products.map((p) => [p.id, p]))

  // Merge duplicate lines so the same product can't be listed twice
  const quantities = new Map<string, number>()
  for (const line of lines) {
    quantities.set(line.id, (quantities.get(line.id) ?? 0) + line.quantity)
  }

  const items: CartItem[] = []
  for (const [id, quantity] of quantities) {
    const product = byId.get(id)
    if (!product) {
      throw new PricingError('An item in your cart is no longer available. Please review your cart.')
    }
    if (product.stock_quantity < 1) {
      throw new PricingError(`${product.name} is sold out. Please remove it from your cart.`)
    }
    if (quantity > product.stock_quantity) {
      throw new PricingError(
        `Only ${product.stock_quantity} of ${product.name} left. Please lower the quantity in your cart.`
      )
    }
    items.push({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity,
      image: product.images[0] ?? '',
      slug: product.slug,
      size: product.size,
    })
  }

  const quote = getFulfilmentQuote(fulfilment)
  if (!quote) throw new PricingError('We don’t deliver to that area yet.')

  // Work in kobo to avoid floating-point drift, then convert back
  const subtotalKobo = items.reduce((sum, i) => sum + Math.round(i.price * 100) * i.quantity, 0)
  const deliveryKobo = Math.round(quote.fee * 100)

  return {
    items,
    subtotal: subtotalKobo / 100,
    deliveryFee: quote.fee,
    deliveryRegion: quote.label,
    total: (subtotalKobo + deliveryKobo) / 100,
  }
}

/** Naira to kobo, the unit Paystack charges in */
export function toKobo(naira: number): number {
  return Math.round(naira * 100)
}
