import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

const mockSignUp = vi.fn()
const mockSignInSocial = vi.fn()

vi.mock('@/lib/auth-client', () => ({
  authClient: {
    signUp: { email: (...args: unknown[]) => mockSignUp(...args) },
    signIn: { social: (...args: unknown[]) => mockSignInSocial(...args) },
  },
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
    await userEvent.type(getInput(container, 'password'), 'Secret123!')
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
    await userEvent.type(getInput(container, 'password'), 'Secret123!')
    await userEvent.type(getInput(container, 'confirmPassword'), 'Secret123!')
    await userEvent.click(screen.getByRole('button', { name: /create account/i }))
    await waitFor(() => {
      expect(mockSignUp).toHaveBeenCalledWith(
        expect.objectContaining({ email: 'user@example.com', password: 'Secret123!' })
      )
    })
  })

  it('shows "Check Your Email" state on successful signup', async () => {
    mockSignUp.mockResolvedValue({ error: null })
    const { container } = render(<SignupPage />)
    await userEvent.type(getInput(container, 'email'), 'user@example.com')
    await userEvent.type(getInput(container, 'password'), 'Secret123!')
    await userEvent.type(getInput(container, 'confirmPassword'), 'Secret123!')
    await userEvent.click(screen.getByRole('button', { name: /create account/i }))
    await waitFor(() => {
      expect(screen.getByText(/check your email/i)).toBeInTheDocument()
    })
  })

  it('shows auth error message on failed signup', async () => {
    mockSignUp.mockResolvedValue({ error: { message: 'Email already registered' } })
    const { container } = render(<SignupPage />)
    await userEvent.type(getInput(container, 'email'), 'user@example.com')
    await userEvent.type(getInput(container, 'password'), 'Secret123!')
    await userEvent.type(getInput(container, 'confirmPassword'), 'Secret123!')
    await userEvent.click(screen.getByRole('button', { name: /create account/i }))
    await waitFor(() => {
      expect(screen.getByText('Email already registered')).toBeInTheDocument()
    })
  })

  it('calls signIn.social when Google button is clicked', async () => {
    mockSignInSocial.mockResolvedValue({})
    render(<SignupPage />)
    await userEvent.click(screen.getByRole('button', { name: /continue with google/i }))
    await waitFor(() => {
      expect(mockSignInSocial).toHaveBeenCalledWith(
        expect.objectContaining({ provider: 'google' })
      )
    })
  })
})
