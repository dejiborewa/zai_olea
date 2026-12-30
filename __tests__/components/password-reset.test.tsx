import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

const mocks = vi.hoisted(() => ({ request: vi.fn(), reset: vi.fn(), query: '' }))

vi.mock('@/lib/auth-client', () => ({
  authClient: { requestPasswordReset: mocks.request, resetPassword: mocks.reset },
}))
vi.mock('next/navigation', () => ({ useSearchParams: () => new URLSearchParams(mocks.query) }))

import ForgotPasswordPage from '@/app/(auth)/forgot-password/page'
import ResetPasswordPage from '@/app/(auth)/reset-password/page'

const input = (name: string) => document.querySelector(`input[name="${name}"]`)!

beforeEach(() => vi.clearAllMocks())

describe('forgot password page', () => {
  async function submit() {
    render(<ForgotPasswordPage />)
    await userEvent.type(screen.getByLabelText('Email'), 'jane@example.com')
    await userEvent.click(screen.getByRole('button', { name: /send reset link/i }))
  }

  it('requests a link without revealing whether the account exists', async () => {
    mocks.request.mockResolvedValue({ error: null })
    await submit()
    expect(await screen.findByText(/If there is an account for/)).toBeInTheDocument()
    expect(mocks.request).toHaveBeenCalledWith({ email: 'jane@example.com', redirectTo: '/reset-password' })
  })

  it('explains when there were too many attempts', async () => {
    mocks.request.mockResolvedValue({ error: { status: 429 } })
    await submit()
    expect(await screen.findByRole('alert')).toHaveTextContent(/too many attempts/i)
  })
})

describe('reset password page', () => {
  async function submit(password: string, confirm = password) {
    mocks.query = 'token=abc'
    render(<ResetPasswordPage />)
    await userEvent.type(input('password'), password)
    await userEvent.type(input('confirmPassword'), confirm)
    await userEvent.click(screen.getByRole('button', { name: /save password/i }))
  }

  it('saves a new password', async () => {
    mocks.reset.mockResolvedValue({ error: null })
    await submit('NewPass1!')
    expect(await screen.findByText('Password Updated')).toBeInTheDocument()
    expect(mocks.reset).toHaveBeenCalledWith({ newPassword: 'NewPass1!', token: 'abc' })
  })

  it('applies the signup password rules', async () => {
    await submit('password')
    expect(await screen.findByText('Must contain an uppercase letter')).toBeInTheDocument()
    expect(mocks.reset).not.toHaveBeenCalled()
  })

  it('requires both passwords to match', async () => {
    await submit('NewPass1!', 'NewPass2!')
    expect(await screen.findByText('Passwords do not match')).toBeInTheDocument()
    expect(mocks.reset).not.toHaveBeenCalled()
  })

  it('offers a new link when the token was already used', async () => {
    mocks.reset.mockResolvedValue({ error: { code: 'INVALID_TOKEN' } })
    await submit('NewPass1!')
    expect(await screen.findByText('Link Expired')).toBeInTheDocument()
  })

  it('offers a new link when the emailed link has expired', () => {
    mocks.query = 'error=INVALID_TOKEN'
    render(<ResetPasswordPage />)
    expect(screen.getByRole('link', { name: /send a new link/i })).toHaveAttribute('href', '/forgot-password')
  })
})
