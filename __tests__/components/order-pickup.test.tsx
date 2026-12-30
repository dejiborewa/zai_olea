import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

vi.mock('next/navigation', () => ({ useParams: () => ({ ref: 'ZO_1' }) }))

import OrderPage from '@/app/order/[ref]/page'

const order = {
  customer_name: 'Jane Doe', customer_email: 'jane@example.com', customer_phone: '+234 8012345678',
  items: [], total: 12000, status: 'paid', paystack_ref: 'ZO_1',
}

describe('order confirmation', () => {
  it('tells pickup customers where to collect and to wait for a call', async () => {
    localStorage.setItem('order_ZO_1', JSON.stringify({
      ...order, delivery_fee: 0, delivery_region: 'Store pickup',
      shipping_address: 'AP Filling Station, Ojodu (Weekdays, 10 AM – 4 PM)',
    }))
    render(<OrderPage />)
    expect(await screen.findByText(/Collect from: AP Filling Station, Ojodu/)).toBeInTheDocument()
    expect(screen.getByText(/call you when your order is ready/i)).toBeInTheDocument()
    expect(screen.getByText('Free')).toBeInTheDocument()
  })

  it('shows the address and no pickup line for deliveries', async () => {
    localStorage.setItem('order_ZO_1', JSON.stringify({
      ...order, delivery_fee: 5000, delivery_region: 'Yaba – Surulere',
      shipping_address: '1 Herbert Macaulay Way, Yaba, Lagos',
    }))
    render(<OrderPage />)
    expect(await screen.findByText(/Shipping to: 1 Herbert Macaulay Way/)).toBeInTheDocument()
    expect(screen.queryByText(/call you when/i)).not.toBeInTheDocument()
  })

  it('tells the customer when part of a paid order is short of stock', async () => {
    localStorage.setItem('order_ZO_1', JSON.stringify({
      ...order, stock_short: true, shipping_address: '1 Herbert Macaulay Way, Yaba, Lagos',
    }))
    render(<OrderPage />)
    expect(await screen.findByText(/checking stock for part of your order/i)).toBeInTheDocument()
  })
})
