import { getSupabase } from './supabase'
import type { Category, Product } from './types'

export async function getCategories(): Promise<Category[]> {
  const { data, error } = await getSupabase()
    .from('categories')
    .select('id, name, slug')
    .order('name')

  if (error) throw new Error(error.message)
  return data
}

export async function getProducts(params?: {
  category?: string
  q?: string
  featured?: boolean
}): Promise<Product[]> {
  let query = getSupabase()
    .from('products')
    .select('*, category:categories(id, name, slug)')

  if (params?.featured) {
    query = query.eq('featured', true)
  }

  if (params?.category) {
    query = query.eq('categories.slug', params.category)
  }

  if (params?.q) {
    query = query.or(
      `name.ilike.%${params.q}%,description.ilike.%${params.q}%,scent.ilike.%${params.q}%`
    )
  }

  const { data, error } = await query.order('created_at', { ascending: false })

  if (error) throw new Error(error.message)

  // category filter via join requires client-side filtering since PostgREST
  // doesn't support WHERE on embedded relations in the same query
  if (params?.category) {
    return (data as Product[]).filter((p) => p.category?.slug === params.category)
  }

  return data as Product[]
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const { data, error } = await getSupabase()
    .from('products')
    .select('*, category:categories(id, name, slug)')
    .eq('slug', slug)
    .single()

  if (error) {
    if (error.code === 'PGRST116') return null // no rows
    throw new Error(error.message)
  }

  return data as Product
}

export async function getRelatedProducts(product: Product): Promise<Product[]> {
  const { data, error } = await getSupabase()
    .from('products')
    .select('*, category:categories(id, name, slug)')
    .eq('category_id', product.category_id)
    .neq('id', product.id)
    .limit(3)

  if (error) throw new Error(error.message)
  return data as Product[]
}
