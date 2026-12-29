import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

const mockPush = vi.fn()
const mockRefresh = vi.fn()
const mockSignInEmail = vi.fn()
const mockSignInSocial = vi.fn()

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, refresh: mockRefresh }),
  useSearchParams: () => new URLSearchParams(),
}))

vi.mock('@/lib/auth-client', () => ({
  authClient: {
    signIn: {
      email: (...args: unknown[]) => mockSignInEmail(...args),
      social: (...args: unknown[]) => mockSignInSocial(...args),
    },
  },
}))

vi.mock('next/link', () => ({
  default: ({ href, children }: { href: string; children: React.ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}))

import LoginPage from '@/app/(auth)/login/page'

function getEmailInput(container: HTMLElement) {
  return container.querySelector('input[name="email"]') as HTMLInputElement
}
function getPasswordInput(container: HTMLElement) {
  return container.querySelector('input[name="password"]') as HTMLInputElement
}

describe('LoginForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('shows validation errors on empty submit', async () => {
    render(<LoginPage />)
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }))
    await waitFor(() => {
      expect(screen.getByText(/valid email is required/i)).toBeInTheDocument()
    })
  })

  it('shows error for invalid email format', async () => {
    const { container } = render(<LoginPage />)
    await userEvent.type(getEmailInput(container), 'not-an-email')
    await userEvent.type(getPasswordInput(container), 'secret123')
    // Use fireEvent.submit to bypass native HTML5 email constraint validation in jsdom
    fireEvent.submit(container.querySelector('form')!)
    await waitFor(() => {
      expect(screen.getByText(/valid email is required/i)).toBeInTheDocument()
    })
  })

  it('shows error for short password', async () => {
    const { container } = render(<LoginPage />)
    await userEvent.type(getEmailInput(container), 'user@example.com')
    await userEvent.type(getPasswordInput(container), 'abc')
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }))
    await waitFor(() => {
      expect(screen.getByText(/at least 6 characters/i)).toBeInTheDocument()
    })
  })

  it('calls signIn.email on valid submit', async () => {
    mockSignInEmail.mockResolvedValue({ error: null })
    const { container } = render(<LoginPage />)
    await userEvent.type(getEmailInput(container), 'user@example.com')
    await userEvent.type(getPasswordInput(container), 'secret123')
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }))
    await waitFor(() => {
      expect(mockSignInEmail).toHaveBeenCalledWith({
        email: 'user@example.com',
        password: 'secret123',
      })
    })
  })

  it('shows auth error message on failed sign in', async () => {
    mockSignInEmail.mockResolvedValue({ error: { message: 'Invalid credentials' } })
    const { container } = render(<LoginPage />)
    await userEvent.type(getEmailInput(container), 'user@example.com')
    await userEvent.type(getPasswordInput(container), 'secret123')
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }))
    await waitFor(() => {
      expect(screen.getByText('Invalid credentials')).toBeInTheDocument()
    })
  })

  it('calls signIn.social when Google button is clicked', async () => {
    mockSignInSocial.mockResolvedValue({})
    render(<LoginPage />)
    await userEvent.click(screen.getByRole('button', { name: /continue with google/i }))
    await waitFor(() => {
      expect(mockSignInSocial).toHaveBeenCalledWith(
        expect.objectContaining({ provider: 'google' })
      )
    })
  })

  it('disables sign-in button while loading', async () => {
    mockSignInEmail.mockReturnValue(new Promise(() => {}))
    const { container } = render(<LoginPage />)
    await userEvent.type(getEmailInput(container), 'user@example.com')
    await userEvent.type(getPasswordInput(container), 'secret123')
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }))
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /signing in/i })).toBeDisabled()
    })
  })
})
