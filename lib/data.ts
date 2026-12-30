import { getSql } from './db'
import type { Category, Order, Product } from './types'

// numeric columns come back from Postgres as strings, so price is cast to
// float8; timestamps are returned as ISO strings to match the app's types.
const PRODUCT_SELECT = `
  select
    p.id, p.name, p.slug, p.description,
    p.price::float8 as price,
    p.category_id, p.stock_quantity, p.images, p.featured, p.size, p.scent,
    to_json(p.created_at) #>> '{}' as created_at,
    case when c.id is null then null
         else json_build_object('id', c.id, 'name', c.name, 'slug', c.slug)
    end as category
  from products p
  left join categories c on c.id = p.category_id
`

export async function getCategories(): Promise<Category[]> {
  const rows = await getSql().query('select id, name, slug from categories order by name')
  return rows as Category[]
}

export async function getProducts(params?: {
  category?: string
  q?: string
  featured?: boolean
}): Promise<Product[]> {
  const where: string[] = []
  const values: unknown[] = []

  if (params?.featured) {
    where.push('p.featured = true')
  }

  if (params?.category) {
    values.push(params.category)
    where.push(`c.slug = $${values.length}`)
  }

  if (params?.q) {
    values.push(`%${params.q}%`)
    const n = values.length
    where.push(`(p.name ilike $${n} or p.description ilike $${n} or p.scent ilike $${n})`)
  }

  const text =
    PRODUCT_SELECT +
    (where.length ? ` where ${where.join(' and ')}` : '') +
    ' order by p.created_at desc'

  const rows = await getSql().query(text, values)
  return rows as Product[]
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const rows = await getSql().query(`${PRODUCT_SELECT} where p.slug = $1 limit 1`, [slug])
  return (rows[0] as Product | undefined) ?? null
}

export async function getRelatedProducts(product: Product): Promise<Product[]> {
  const rows = await getSql().query(
    `${PRODUCT_SELECT} where p.category_id = $1 and p.id <> $2 limit 3`,
    [product.category_id, product.id]
  )
  return rows as Product[]
}

export async function getProductsByIds(ids: string[]): Promise<Product[]> {
  if (ids.length === 0) return []
  const rows = await getSql().query(`${PRODUCT_SELECT} where p.id = any($1::uuid[])`, [ids])
  return rows as Product[]
}

const ORDER_COLUMNS = `
  id, customer_name, customer_email, customer_phone, shipping_address, items,
  subtotal::float8 as subtotal, delivery_fee::float8 as delivery_fee, delivery_region,
  total::float8 as total, status, paystack_ref, stock_short,
  to_json(created_at) #>> '{}' as created_at
`

/** Orders the customer actually paid for; abandoned checkouts stay hidden */
export async function getOrdersByEmail(email: string): Promise<Order[]> {
  const rows = await getSql().query(
    `select ${ORDER_COLUMNS} from orders
     where customer_email = $1 and status <> 'pending'
     order by created_at desc`,
    [email]
  )
  return rows as Order[]
}

export async function getOrderByRef(paystackRef: string): Promise<Order | null> {
  const rows = await getSql().query(
    `select ${ORDER_COLUMNS} from orders where paystack_ref = $1 limit 1`,
    [paystackRef]
  )
  return (rows[0] as Order | undefined) ?? null
}

export type NewOrder = Omit<Order, 'id' | 'created_at' | 'status'> & {
  subtotal: number
  delivery_fee: number
  delivery_region: string
}

/** Saves an order the server has priced, before payment. Status is 'pending'. */
export async function createPendingOrder(order: NewOrder): Promise<Order> {
  const rows = await getSql().query(
    `insert into orders
       (customer_name, customer_email, customer_phone, shipping_address, items,
        subtotal, delivery_fee, delivery_region, total, status, paystack_ref)
     values ($1, $2, $3, $4, $5::jsonb, $6, $7, $8, $9, 'pending', $10)
     returning ${ORDER_COLUMNS}`,
    [
      order.customer_name,
      order.customer_email,
      order.customer_phone,
      order.shipping_address,
      JSON.stringify(order.items),
      order.subtotal,
      order.delivery_fee,
      order.delivery_region,
      order.total,
      order.paystack_ref,
    ]
  )
  return rows[0] as Order
}

// One statement, so the order is marked paid and stock reduced together or not
// at all. Locking the order first means only one caller ever sees it as pending.
// Products are locked in id order so two orders can't deadlock each other.
// A product without enough stock is left alone and the order is flagged.
const MARK_PAID = `
  with target as materialized (
    select id, items from orders
    where paystack_ref = $1 and status = 'pending'
    for update
  ),
  lines as materialized (
    select (item->>'id')::uuid as product_id, sum((item->>'quantity')::int)::int as quantity
    from target, jsonb_array_elements(target.items) as item
    group by 1
  ),
  locked as materialized (
    select id from products
    where id in (select product_id from lines)
    order by id
    for update
  ),
  taken as (
    update products p
    set stock_quantity = p.stock_quantity - l.quantity
    from lines l join locked on locked.id = l.product_id
    where p.id = l.product_id and p.stock_quantity >= l.quantity
    returning p.id
  )
  update orders o
  set status = 'paid',
      stock_short = (select count(*) from taken) < (select count(*) from lines)
  from target
  where o.id = target.id
  returning o.id
`

/**
 * Moves a pending order to 'paid' and takes its items out of stock. Safe to
 * call twice (the verify route and the webhook can race): only the first call
 * changes anything, and only that call gets `newlyPaid: true`.
 */
export async function markOrderPaid(
  paystackRef: string
): Promise<{ order: Order | null; newlyPaid: boolean }> {
  const changed = await getSql().query(MARK_PAID, [paystackRef])
  return { order: await getOrderByRef(paystackRef), newlyPaid: changed.length > 0 }
}
