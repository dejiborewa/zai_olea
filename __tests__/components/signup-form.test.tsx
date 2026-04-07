import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

const mockSignUp = vi.fn()
const mockSignInWithOAuth = vi.fn()

vi.mock('@/lib/supabase', () => ({
  createBrowserSupabaseClient: vi.fn(() => ({
    auth: {
      signUp: mockSignUp,
      signInWithOAuth: mockSignInWithOAuth,
    },
  })),
}))

vi.mock('next/link', () => ({
  default: ({ href, children }: { href: string; children: React.ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}))

import SignupPage from '@/app/(auth)/signup/page'

function getInput(container: HTMLElement, name: string) {
  return container.querySelector(`input[name="${name}"]`) as HTMLInputElement
}

describe('SignupPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('shows error when passwords do not match', async () => {
    const { container } = render(<SignupPage />)
    await userEvent.type(getInput(container, 'email'), 'user@example.com')
    await userEvent.type(getInput(container, 'password'), 'secret123')
    await userEvent.type(getInput(container, 'confirmPassword'), 'different')
    await userEvent.click(screen.getByRole('button', { name: /create account/i }))
    await waitFor(() => {
      expect(screen.getByText(/passwords do not match/i)).toBeInTheDocument()
    })
  })

  it('calls signUp on valid submit', async () => {
    mockSignUp.mockResolvedValue({ error: null })
    const { container } = render(<SignupPage />)
    await userEvent.type(getInput(container, 'email'), 'user@example.com')
    await userEvent.type(getInput(container, 'password'), 'secret123')
    await userEvent.type(getInput(container, 'confirmPassword'), 'secret123')
    await userEvent.click(screen.getByRole('button', { name: /create account/i }))
    await waitFor(() => {
      expect(mockSignUp).toHaveBeenCalledWith(
        expect.objectContaining({ email: 'user@example.com', password: 'secret123' })
      )
    })
  })

  it('shows "Check Your Email" state on successful signup', async () => {
    mockSignUp.mockResolvedValue({ error: null })
    const { container } = render(<SignupPage />)
    await userEvent.type(getInput(container, 'email'), 'user@example.com')
    await userEvent.type(getInput(container, 'password'), 'secret123')
    await userEvent.type(getInput(container, 'confirmPassword'), 'secret123')
    await userEvent.click(screen.getByRole('button', { name: /create account/i }))
    await waitFor(() => {
      expect(screen.getByText(/check your email/i)).toBeInTheDocument()
    })
  })

  it('shows Supabase error message on failed signup', async () => {
    mockSignUp.mockResolvedValue({ error: { message: 'Email already registered' } })
    const { container } = render(<SignupPage />)
    await userEvent.type(getInput(container, 'email'), 'user@example.com')
    await userEvent.type(getInput(container, 'password'), 'secret123')
    await userEvent.type(getInput(container, 'confirmPassword'), 'secret123')
    await userEvent.click(screen.getByRole('button', { name: /create account/i }))
    await waitFor(() => {
      expect(screen.getByText('Email already registered')).toBeInTheDocument()
    })
  })

  it('calls signInWithOAuth when Google button is clicked', async () => {
    mockSignInWithOAuth.mockResolvedValue({})
    render(<SignupPage />)
    await userEvent.click(screen.getByRole('button', { name: /continue with google/i }))
    await waitFor(() => {
      expect(mockSignInWithOAuth).toHaveBeenCalledWith(
        expect.objectContaining({ provider: 'google' })
      )
    })
  })
})
