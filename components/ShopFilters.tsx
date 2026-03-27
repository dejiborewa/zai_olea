'use client'

import { useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import type { Category } from '@/lib/types'

export default function ShopFilters({
  categories,
  activeCategory,
  activeQ,
}: {
  categories: Category[]
  activeCategory?: string
  activeQ?: string
}) {
  const router = useRouter()
  const pathname = usePathname()
  const [searchValue, setSearchValue] = useState(activeQ ?? '')

  function updateParam(key: string, value: string | undefined) {
    const params = new URLSearchParams(window.location.search)
    if (value) {
      params.set(key, value)
    } else {
      params.delete(key)
    }
    router.push(`${pathname}?${params.toString()}`)
  }

  function commitSearch() {
    updateParam('q', searchValue || undefined)
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Search */}
      <div>
        <p className="text-[10px] tracking-[0.2em] uppercase text-muted mb-3">
          Search
        </p>
        <input
          type="search"
          placeholder="e.g. signature..."
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          onBlur={commitSearch}
          onKeyDown={(e) => e.key === 'Enter' && commitSearch()}
          className="w-full border border-border bg-transparent px-3 py-2 text-sm placeholder:text-muted focus:outline-none focus:border-foreground transition-colors"
        />
      </div>

      {/* Categories */}
      <div>
        <p className="text-[10px] tracking-[0.2em] uppercase text-muted mb-3">
          Category
        </p>
        <div className="flex flex-col gap-2">
          <button
            onClick={() => updateParam('category', undefined)}
            className={`text-left text-sm transition-colors ${
              !activeCategory
                ? 'text-foreground font-medium'
                : 'text-muted hover:text-foreground'
            }`}
          >
            All Products
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => updateParam('category', cat.slug)}
              className={`text-left text-sm transition-colors ${
                activeCategory === cat.slug
                  ? 'text-foreground font-medium'
                  : 'text-muted hover:text-foreground'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
