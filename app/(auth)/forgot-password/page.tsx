'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Link from 'next/link'
import { authClient } from '@/lib/auth-client'

const schema = z.object({ email: z.string().email('Valid email is required') })
type FormData = z.infer<typeof schema>

export default function ForgotPasswordPage() {
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [serverError, setServerError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  async function onSubmit({ email }: FormData) {
    setServerError(null)
    const { error } = await authClient.requestPasswordReset({ email, redirectTo: '/reset-password' })
    if (error) {
      setServerError(
        error.status === 429
          ? 'Too many attempts. Please wait a minute and try again.'
          : 'Something went wrong. Please try again.'
      )
      return
    }
    setSentTo(email)
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4">
      <div className="w-full max-w-sm animate-fade-up">
        <h1 className="text-sm font-semibold tracking-[0.25em] uppercase mb-4 text-center">
          {sentTo ? 'Check Your Email' : 'Forgot Password'}
        </h1>

        {sentTo ? (
          // The same message whether or not the account exists
          <p className="text-sm text-muted leading-relaxed text-center">
            If there is an account for <span className="text-foreground">{sentTo}</span>, we&apos;ve
            sent a link to reset the password. It expires in 1 hour.
          </p>
        ) : (
          <>
            <p className="text-sm text-muted leading-relaxed text-center mb-8">
              Enter your email and we&apos;ll send you a link to choose a new password.
            </p>
            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label htmlFor="email" className="text-[10px] tracking-[0.2em] uppercase text-muted">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  className={`border bg-transparent px-4 py-2.5 text-sm focus:outline-none transition-colors ${
                    errors.email ? 'border-red-400' : 'border-border focus:border-foreground'
                  }`}
                  {...register('email')}
                />
                {errors.email && <p className="text-xs text-red-400">{errors.email.message}</p>}
              </div>

              {serverError && (
                <p role="alert" className="text-xs text-red-400 text-center">{serverError}</p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-2 bg-primary text-background py-2.5 text-xs tracking-[0.2em] uppercase hover:opacity-80 transition-opacity disabled:opacity-50"
              >
                {isSubmitting ? 'Sending…' : 'Send Reset Link'}
              </button>
            </form>
          </>
        )}

        <p className="text-center text-xs text-muted mt-6">
          <Link href="/login" className="text-foreground underline underline-offset-2">
            Back to sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
