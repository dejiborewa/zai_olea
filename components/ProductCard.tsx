import Image from 'next/image'
import Link from 'next/link'
import type { Product } from '@/lib/types'
import { formatPrice } from '@/lib/utils'

export default function ProductCard({ product }: { product: Product }) {
  return (
    <Link href={`/shop/${product.slug}`} className="group flex flex-col">
      <div className="aspect-square w-full overflow-hidden relative">
        <Image
          src="/signature.jpeg"
          alt={product.name}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-500"
          sizes="(max-width: 640px) 50vw, 33vw"
        />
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
