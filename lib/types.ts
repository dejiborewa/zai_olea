import type { FulfilmentMethod } from './delivery'

export interface Category {
  id: string
  name: string
  slug: string
}

export interface Product {
  id: string
  name: string
  slug: string
  description: string
  price: number
  category_id: string
  category?: Category
  stock_quantity: number
  images: string[]
  featured: boolean
  size: string
  scent: string
  created_at: string
}

export interface CartItem {
  id: string
  name: string
  price: number
  quantity: number
  image: string
  slug: string
  size: string
}

export interface CheckoutFormData {
  method: FulfilmentMethod
  full_name: string
  email: string
  phone: string
  /** Empty for store pickup */
  address: string
  /** Lagos delivery area, empty for store pickup */
  city: string
}

export interface Order {
  id?: string
  customer_name: string
  customer_email: string
  customer_phone: string
  shipping_address: string
  items: CartItem[]
  subtotal?: number
  delivery_fee?: number
  delivery_region?: string | null
  total: number
  status: 'pending' | 'paid' | 'fulfilled' | 'cancelled'
  paystack_ref: string
  /** Paid, but there wasn't enough stock for every item: restock or refund */
  stock_short?: boolean
  created_at?: string
}
