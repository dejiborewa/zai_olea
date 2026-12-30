'use client'

import { InputHTMLAttributes, useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Link from 'next/link'
import { authClient } from '@/lib/auth-client'
import GoogleAuthButton from '@/components/GoogleAuthButton'

const schema = z.object({
  email: z.string().email('Valid email is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})
type FormData = z.infer<typeof schema>

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  error?: string
}

function Field({ label, error, ...props }: FieldProps) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-[10px] tracking-[0.2em] uppercase text-muted">
        {label}
      </label>
      <input
        className={`border bg-transparent px-4 py-2.5 text-sm focus:outline-none transition-colors ${
          error ? 'border-red-400' : 'border-border focus:border-foreground'
        }`}
        {...props}
      />
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  )
}

function PasswordField({ label, error, ...props }: FieldProps) {
  const [visible, setVisible] = useState(false)
  return (
    <div className="flex flex-col gap-1">
      <label className="text-[10px] tracking-[0.2em] uppercase text-muted">
        {label}
      </label>
      <div className="relative">
        <input
          type={visible ? 'text' : 'password'}
          className={`w-full border bg-transparent px-4 py-2.5 pr-10 text-sm focus:outline-none transition-colors ${
            error ? 'border-red-400' : 'border-border focus:border-foreground'
          }`}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-foreground transition-colors"
          aria-label={visible ? 'Hide password' : 'Show password'}
        >
          {visible ? (
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
              <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
              <line x1="1" y1="1" x2="23" y2="23"/>
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
              <circle cx="12" cy="12" r="3"/>
            </svg>
          )}
        </button>
      </div>
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  )
}

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [serverError, setServerError] = useState<string | null>(
    searchParams.get('error') ? 'Authentication failed. Please try again.' : null
  )
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  async function onSubmit(data: FormData) {
    setLoading(true)
    setServerError(null)
    const { error } = await authClient.signIn.email({
      email: data.email,
      password: data.password,
    })
    if (error) {
      setServerError(
        error.code === 'EMAIL_NOT_VERIFIED'
          ? 'Please verify your email first. We just sent you a new confirmation link.'
          : error.message ?? 'Sign in failed. Please try again.'
      )
      setLoading(false)
      return
    }
    const next = searchParams.get('next') ?? '/account'
    router.push(next)
    router.refresh()
  }

  return (
    <>
      <div className="mb-6">
        <GoogleAuthButton next={searchParams.get('next') ?? undefined} />
      </div>

      <div className="flex items-center gap-3 mb-6">
        <hr className="flex-1 border-border" />
        <span className="text-[10px] tracking-widest uppercase text-muted">or</span>
        <hr className="flex-1 border-border" />
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <Field
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />
        <PasswordField
          label="Password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <Link
          href="/forgot-password"
          className="self-end text-xs text-muted underline underline-offset-2 hover:text-foreground transition-colors"
        >
          Forgot password?
        </Link>

        {serverError && (
          <p className="text-xs text-red-400 text-center">{serverError}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="mt-2 bg-primary text-background py-2.5 text-xs tracking-[0.2em] uppercase hover:opacity-80 transition-opacity disabled:opacity-50"
        >
          {loading ? 'Signing in…' : 'Sign In'}
        </button>
      </form>

      <p className="text-center text-xs text-muted mt-6">
        No account?{' '}
        <Link href="/signup" className="text-foreground underline underline-offset-2">
          Sign up
        </Link>
      </p>
    </>
  )
}

export default function LoginPage() {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4">
      <div className="w-full max-w-sm animate-fade-up">
        <h1 className="text-sm font-semibold tracking-[0.25em] uppercase mb-8 text-center">
          Sign In
        </h1>
        <Suspense>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  )
}
