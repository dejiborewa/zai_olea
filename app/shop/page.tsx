import { getCategories, getProducts } from '@/lib/data'
import ProductCard from '@/components/ProductCard'
import ShopFilters from '@/components/ShopFilters'

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>
}) {
  const { category, q } = await searchParams
  const [categories, products] = await Promise.all([
    getCategories(),
    getProducts({ category, q }),
  ])

  const activeCategory = categories.find((c) => c.slug === category)

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12">
      <div className="mb-10">
        <h1 className="text-3xl sm:text-4xl font-light tracking-tight">
          The Collection
        </h1>
        <p className="mt-2 text-sm text-muted">
          {products.length} {products.length === 1 ? 'product' : 'products'}
          {activeCategory && ` in ${activeCategory.name}`}
          {q && ` matching &ldquo;${q}&rdquo;`}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-10">
        <aside className="sm:w-44 shrink-0">
          <ShopFilters
            categories={categories}
            activeCategory={category}
            activeQ={q}
          />
        </aside>

        <div className="flex-1">
          {products.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <p className="text-sm text-muted">No products found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 sm:gap-10">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
