import { categories as mockCategories, products as mockProducts } from './mock-data'
import type { Category, Product } from './types'

export async function getCategories(): Promise<Category[]> {
  return mockCategories
}

export async function getProducts(params?: {
  category?: string
  q?: string
  featured?: boolean
}): Promise<Product[]> {
  let result = [...mockProducts]

  if (params?.featured) {
    result = result.filter((p) => p.featured)
  }

  if (params?.category) {
    const cat = mockCategories.find((c) => c.slug === params.category)
    if (cat) result = result.filter((p) => p.category_id === cat.id)
  }

  if (params?.q) {
    const q = params.q.toLowerCase()
    result = result.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.scent.toLowerCase().includes(q)
    )
  }

  return result.map((p) => ({
    ...p,
    category: mockCategories.find((c) => c.id === p.category_id),
  }))
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const product = mockProducts.find((p) => p.slug === slug)
  if (!product) return null
  return {
    ...product,
    category: mockCategories.find((c) => c.id === product.category_id),
  }
}

export async function getRelatedProducts(product: Product): Promise<Product[]> {
  return mockProducts
    .filter((p) => p.category_id === product.category_id && p.id !== product.id)
    .slice(0, 3)
    .map((p) => ({
      ...p,
      category: mockCategories.find((c) => c.id === p.category_id),
    }))
}
