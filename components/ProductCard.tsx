import SkeletonImage from '@/components/SkeletonImage'
import Link from 'next/link'
import type { Product } from '@/lib/types'
import { formatPrice } from '@/lib/utils'
import { cloudinaryUrl } from '@/lib/cloudinary'
import ProductImagePlaceholder from '@/components/ProductImagePlaceholder'

export default function ProductCard({ product }: { product: Product }) {
  const imageSrc = product.images[0] ? cloudinaryUrl(product.images[0]) : null

  return (
    <Link href={`/shop/${product.slug}`} className="group flex flex-col">
      <div className="aspect-square w-full overflow-hidden relative">
        {imageSrc ? (
          <SkeletonImage
            src={imageSrc}
            alt={product.name}
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 640px) 50vw, 33vw"
          />
        ) : (
          <ProductImagePlaceholder
            name={product.name}
            scent={product.scent}
            slug={product.slug}
          />
        )}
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
