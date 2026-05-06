import Link from 'next/link'
import { getProducts } from '@/lib/data'
import ProductCard from '@/components/ProductCard'
import Button from '@/components/ui/Button'

export default async function HomePage() {
  const featured = await getProducts({ featured: true })

  return (
    <>
      {/* Hero */}
      <section className="flex min-h-[85vh] flex-col items-center justify-center px-4 text-center">
        <p className="animate-fade-up text-[10px] tracking-[0.4em] uppercase text-muted mb-6">
          Scent for body &amp; home
        </p>
        <h1 className="animate-fade-up delay-200 text-5xl sm:text-7xl font-light tracking-tight leading-none mb-8 max-w-2xl">
          Wear your<br />signature scent.
        </h1>
        <p className="animate-fade-up delay-300 text-sm text-muted max-w-sm leading-relaxed mb-10">
          Thoughtfully crafted body oils and home diffusers for those who
          believe scent is the most intimate luxury.
        </p>
        <Link href="/shop" className="animate-fade-up delay-400">
          <Button size="lg">Explore the Collection</Button>
        </Link>
      </section>

      {/* Featured Products */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 pb-24">
        <div className="flex items-baseline justify-between mb-10">
          <p className="text-[10px] tracking-[0.3em] uppercase text-muted">
            Featured
          </p>
          <Link
            href="/shop"
            className="text-[10px] tracking-[0.2em] uppercase text-muted hover:text-foreground transition-colors"
          >
            View all &rarr;
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 sm:gap-10">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Brand strip */}
      <section className="border-t border-border py-20 px-4 text-center">
        <p className="text-[10px] tracking-[0.4em] uppercase text-muted mb-4">
          The Zai Olea Promise
        </p>
        <p className="text-xl sm:text-3xl font-light max-w-xl mx-auto leading-relaxed">
          Every bottle is a ritual.<br />Every scent, a memory.
        </p>
      </section>
    </>
  )
}
