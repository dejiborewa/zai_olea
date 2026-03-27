'use client'

import { useState } from 'react'
import { useCartStore } from '@/store/cart'
import type { Product } from '@/lib/types'
import Button from '@/components/ui/Button'

export default function AddToCartButton({ product }: { product: Product }) {
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  const addItem = useCartStore((s) => s.addItem)

  const outOfStock = product.stock_quantity === 0

  function handleAdd() {
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity,
      image: product.images[0] ?? '',
      slug: product.slug,
      size: product.size,
    })
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-4">
        <span className="text-[10px] tracking-[0.2em] uppercase text-muted">
          Qty
        </span>
        <div className="flex items-center border border-border">
          <button
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="px-3 py-2 text-sm hover:bg-foreground/5 transition-colors"
          >
            &minus;
          </button>
          <span className="px-4 py-2 text-sm min-w-[2.5rem] text-center">
            {quantity}
          </span>
          <button
            onClick={() =>
              setQuantity((q) => Math.min(product.stock_quantity, q + 1))
            }
            className="px-3 py-2 text-sm hover:bg-foreground/5 transition-colors"
          >
            +
          </button>
        </div>
      </div>

      <Button
        size="lg"
        className="w-full"
        onClick={handleAdd}
        disabled={outOfStock}
      >
        {outOfStock ? 'Out of Stock' : added ? 'Added to Cart \u2713' : 'Add to Cart'}
      </Button>
    </div>
  )
}
