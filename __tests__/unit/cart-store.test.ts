import { describe, it, expect, beforeEach } from 'vitest'
import { useCartStore } from '@/store/cart'
import type { CartItem } from '@/lib/types'

const item1: CartItem = { id: 'a', name: 'Olive Oil', price: 5000, quantity: 1, image: '/img.jpg', slug: 'olive-oil', size: '100ml' }
const item2: CartItem = { id: 'b', name: 'Body Butter', price: 8000, quantity: 2, image: '/img2.jpg', slug: 'body-butter', size: '200ml' }

beforeEach(() => {
  useCartStore.setState({ items: [] })
})

describe('addItem', () => {
  it('adds a new item', () => {
    useCartStore.getState().addItem(item1)
    expect(useCartStore.getState().items).toHaveLength(1)
    expect(useCartStore.getState().items[0]).toEqual(item1)
  })

  it('merges quantity when item already exists', () => {
    useCartStore.getState().addItem(item1)
    useCartStore.getState().addItem({ ...item1, quantity: 3 })
    const items = useCartStore.getState().items
    expect(items).toHaveLength(1)
    expect(items[0].quantity).toBe(4)
  })

  it('adds separate items with different ids', () => {
    useCartStore.getState().addItem(item1)
    useCartStore.getState().addItem(item2)
    expect(useCartStore.getState().items).toHaveLength(2)
  })
})

describe('removeItem', () => {
  it('removes item by id', () => {
    useCartStore.getState().addItem(item1)
    useCartStore.getState().addItem(item2)
    useCartStore.getState().removeItem('a')
    const items = useCartStore.getState().items
    expect(items).toHaveLength(1)
    expect(items[0].id).toBe('b')
  })

  it('does nothing if id not found', () => {
    useCartStore.getState().addItem(item1)
    useCartStore.getState().removeItem('nonexistent')
    expect(useCartStore.getState().items).toHaveLength(1)
  })
})

describe('updateQuantity', () => {
  it('updates quantity for existing item', () => {
    useCartStore.getState().addItem(item1)
    useCartStore.getState().updateQuantity('a', 5)
    expect(useCartStore.getState().items[0].quantity).toBe(5)
  })

  it('auto-removes item when quantity < 1', () => {
    useCartStore.getState().addItem(item1)
    useCartStore.getState().updateQuantity('a', 0)
    expect(useCartStore.getState().items).toHaveLength(0)
  })

  it('auto-removes item when quantity is negative', () => {
    useCartStore.getState().addItem(item1)
    useCartStore.getState().updateQuantity('a', -1)
    expect(useCartStore.getState().items).toHaveLength(0)
  })
})

describe('clearCart', () => {
  it('empties the cart', () => {
    useCartStore.getState().addItem(item1)
    useCartStore.getState().addItem(item2)
    useCartStore.getState().clearCart()
    expect(useCartStore.getState().items).toHaveLength(0)
  })
})

describe('total()', () => {
  it('returns 0 for empty cart', () => {
    expect(useCartStore.getState().total()).toBe(0)
  })

  it('calculates total across all items', () => {
    useCartStore.getState().addItem(item1) // 5000 * 1
    useCartStore.getState().addItem(item2) // 8000 * 2 = 16000
    expect(useCartStore.getState().total()).toBe(21000)
  })
})

describe('itemCount()', () => {
  it('returns 0 for empty cart', () => {
    expect(useCartStore.getState().itemCount()).toBe(0)
  })

  it('sums all quantities', () => {
    useCartStore.getState().addItem(item1) // qty 1
    useCartStore.getState().addItem(item2) // qty 2
    expect(useCartStore.getState().itemCount()).toBe(3)
  })
})

describe('saved carts', () => {
  const save = (version: number) =>
    localStorage.setItem(
      'zai-olea-cart',
      JSON.stringify({
        state: { items: [{ id: 'saved-id', name: 'Oil', price: 100, quantity: 1, image: '', slug: 'oil', size: null }] },
        version,
      })
    )

  it('discards a cart saved before the move to Neon', async () => {
    save(0)
    await useCartStore.persist.rehydrate()
    expect(useCartStore.getState().items).toEqual([])
  })

  it('keeps a cart saved by the current version', async () => {
    save(1)
    await useCartStore.persist.rehydrate()
    expect(useCartStore.getState().items).toHaveLength(1)
  })
})
