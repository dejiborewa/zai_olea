import { notFound } from 'next/navigation'
import { getProductBySlug, getRelatedProducts } from '@/lib/data'
import { formatPrice } from '@/lib/utils'
import AddToCartButton from '@/components/AddToCartButton'
import ProductCard from '@/components/ProductCard'

const SCENT_GRADIENTS: Record<string, string> = {
  'Tropical Breeze': 'from-amber-100 to-orange-100',
  Signature: 'from-stone-100 to-amber-50',
  'Dark Leather': 'from-stone-200 to-stone-300',
  'Pure Blossom': 'from-rose-50 to-pink-100',
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) notFound()

  const related = await getRelatedProducts(product)
  const gradient = SCENT_GRADIENTS[product.scent] ?? 'from-stone-100 to-stone-200'

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12">
      {/* Product detail */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-12 mb-24">
        {/* Image placeholder */}
        <div
          className={`aspect-square bg-gradient-to-br ${gradient} flex items-center justify-center`}
        >
          <span className="text-[10px] tracking-[0.3em] uppercase text-muted opacity-40">
            {product.scent}
          </span>
        </div>

        {/* Info */}
        <div className="flex flex-col justify-center gap-6">
          <div>
            <p className="text-[10px] tracking-[0.25em] uppercase text-muted mb-2">
              {product.category?.name} &middot; {product.size}
            </p>
            <h1 className="text-3xl font-light tracking-tight">
              {product.name}
            </h1>
          </div>

          <p className="text-2xl font-medium">{formatPrice(product.price)}</p>

          <p className="text-sm text-muted leading-relaxed max-w-md">
            {product.description}
          </p>

          <p className="text-xs">
            {product.stock_quantity > 0 ? (
              <span className="text-foreground">In stock</span>
            ) : (
              <span className="text-red-500">Out of stock</span>
            )}
          </p>

          <AddToCartButton product={product} />
        </div>
      </div>

      {/* Related products */}
      {related.length > 0 && (
        <div>
          <p className="text-[10px] tracking-[0.3em] uppercase text-muted mb-8">
            More in {product.category?.name}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 sm:gap-10">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
