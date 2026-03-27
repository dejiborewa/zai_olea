import Link from 'next/link'
import type { Product } from '@/lib/types'
import { formatPrice } from '@/lib/utils'

const SCENT_GRADIENTS: Record<string, string> = {
  'Tropical Breeze': 'from-amber-100 to-orange-100',
  Signature: 'from-stone-100 to-amber-50',
  'Dark Leather': 'from-stone-200 to-stone-300',
  'Pure Blossom': 'from-rose-50 to-pink-100',
}

export default function ProductCard({ product }: { product: Product }) {
  const gradient =
    SCENT_GRADIENTS[product.scent] ?? 'from-stone-100 to-stone-200'

  return (
    <Link href={`/shop/${product.slug}`} className="group flex flex-col">
      <div
        className={`aspect-square w-full bg-gradient-to-br ${gradient} flex items-center justify-center overflow-hidden`}
      >
        <span className="text-[10px] tracking-[0.3em] uppercase text-muted opacity-50 group-hover:opacity-80 transition-opacity">
          {product.scent}
        </span>
      </div>
      <div className="mt-4 flex flex-col gap-1">
        <p className="text-[10px] tracking-[0.2em] uppercase text-muted">
          {product.category?.name} &middot; {product.size}
        </p>
        <h3 className="text-sm leading-snug group-hover:opacity-60 transition-opacity">
          {product.name}
        </h3>
        <p className="text-sm font-medium">{formatPrice(product.price)}</p>
      </div>
    </Link>
  )
}
