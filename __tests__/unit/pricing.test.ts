import { describe, it, expect } from 'vitest'
import { PricingError, priceOrder, toKobo } from '@/lib/pricing'
import type { Product } from '@/lib/types'

const product = (id: string, price: number): Product => ({
  id, price,
  name: `Product ${id}`, slug: `product-${id}`, description: '', category_id: 'c',
  stock_quantity: 10, images: [`img-${id}`], featured: false, size: '100ml', scent: '',
  created_at: '',
})

const products = [product('a', 15000), product('b', 8500.5)]

describe('priceOrder', () => {
  it('uses database prices and adds the delivery fee for the area', () => {
    const priced = priceOrder([{ id: 'a', quantity: 2 }, { id: 'b', quantity: 1 }], products, 'Yaba')
    expect(priced.subtotal).toBe(38500.5)
    expect(priced.deliveryRegion).toBe('Yaba – Surulere')
    expect(priced.deliveryFee).toBe(4000)
    expect(priced.total).toBe(42500.5)
    expect(priced.items.map((i) => i.price)).toEqual([15000, 8500.5])
  })

  it('merges duplicate lines for the same product', () => {
    const priced = priceOrder([{ id: 'a', quantity: 1 }, { id: 'a', quantity: 2 }], products, 'Ikeja')
    expect(priced.items).toHaveLength(1)
    expect(priced.items[0].quantity).toBe(3)
    expect(priced.subtotal).toBe(45000)
  })

  it('rejects products that are not in the database', () => {
    expect(() => priceOrder([{ id: 'gone', quantity: 1 }], products, 'Yaba')).toThrow(PricingError)
  })

  it('rejects areas outside the delivery regions', () => {
    expect(() => priceOrder([{ id: 'a', quantity: 1 }], products, 'Abuja')).toThrow(PricingError)
  })
})

describe('toKobo', () => {
  it('rounds to whole kobo', () => {
    expect(toKobo(42500.5)).toBe(4250050)
    expect(toKobo(0.1 + 0.2)).toBe(30)
  })
})
