import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useCartStore } from '@/store/cart'

const mockPay = vi.hoisted(() => vi.fn())

vi.mock('@/lib/checkout-client', () => ({ payForCart: mockPay }))
vi.mock('@/lib/auth-client', () => ({
  authClient: { getSession: vi.fn().mockResolvedValue({ data: null }) },
}))
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn(), back: vi.fn() }),
  useParams: () => ({ token: 'test-token' }),
  usePathname: () => '/checkout',
}))

import MemberCheckout from '@/app/checkout/page'
import GuestCheckout from '@/app/checkout/[token]/page'

const input = (name: string) => document.querySelector(`input[name="${name}"]`)

describe.each([
  ['member', MemberCheckout],
  ['guest', GuestCheckout],
])('%s checkout', (_name, Page) => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockPay.mockResolvedValue({ status: 'closed' })
    sessionStorage.setItem('guest_checkout_test-token', JSON.stringify({ exp: Date.now() + 60_000 }))
    useCartStore.setState({
      items: [{ id: 'a', name: 'Oud Oil', price: 12000, quantity: 1, image: '', slug: 'oud-oil', size: '100ml' }],
    })
  })

  it('takes a pickup order without asking for an address', async () => {
    const user = userEvent.setup()
    render(<Page />)
    expect(input('address')).toBeInTheDocument()

    await user.click(screen.getByRole('radio', { name: /store pickup/i }))
    expect(input('address')).not.toBeInTheDocument()
    expect(screen.getByText('AP Filling Station, Ojodu')).toBeInTheDocument()
    expect(screen.getByText(/Weekdays, 10 AM – 4 PM/)).toBeInTheDocument()
    expect(screen.getByText(/call you when your order is ready/i)).toBeInTheDocument()

    await user.type(input('full_name')!, 'Jane Doe')
    await user.type(input('email')!, 'jane@example.com')
    await user.type(document.querySelector('input[type="tel"]')!, '8012345678')
    await user.click(screen.getByRole('button', { name: /^pay/i }))

    await waitFor(() => expect(mockPay).toHaveBeenCalledTimes(1))
    expect(mockPay.mock.calls[0][1]).toMatchObject({ method: 'pickup', address: '', city: '' })
  })

  it('still asks for an address and area for delivery', async () => {
    const user = userEvent.setup()
    render(<Page />)
    await user.click(screen.getByRole('button', { name: /^pay/i }))
    expect(await screen.findByText('Address is required')).toBeInTheDocument()
    expect(screen.getByText('Please select your delivery area')).toBeInTheDocument()
    expect(mockPay).not.toHaveBeenCalled()
  })
})
