'use client'

import { forwardRef, InputHTMLAttributes, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Link from 'next/link'
import { createBrowserSupabaseClient } from '@/lib/supabase'

const schema = z
  .object({
    email: z.string().email('Valid email is required'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })
type FormData = z.infer<typeof schema>

const Field = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string }
>(({ label, error, ...props }, ref) => (
  <div className="flex flex-col gap-1">
    <label className="text-[10px] tracking-[0.2em] uppercase text-muted">
      {label}
    </label>
    <input
      ref={ref}
      className={`border bg-transparent px-4 py-2.5 text-sm focus:outline-none transition-colors ${
        error ? 'border-red-400' : 'border-border focus:border-foreground'
      }`}
      {...props}
    />
    {error && <p className="text-xs text-red-400">{error}</p>}
  </div>
))
Field.displayName = 'Field'

export default function SignupPage() {
  const [done, setDone] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  async function onSubmit(data: FormData) {
    setLoading(true)
    setServerError(null)
    const supabase = createBrowserSupabaseClient()
    const { error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    })
    if (error) {
      setServerError(error.message)
      setLoading(false)
      return
    }
    setDone(true)
  }

  async function signInWithGoogle() {
    const supabase = createBrowserSupabaseClient()
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    })
  }

  if (done) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4">
        <div className="w-full max-w-sm text-center">
          <h1 className="text-sm font-semibold tracking-[0.25em] uppercase mb-4">
            Check Your Email
          </h1>
          <p className="text-sm text-muted leading-relaxed">
            We sent a confirmation link to your inbox. Click it to activate your
            account, then sign in.
          </p>
          <Link
            href="/login"
            className="inline-block mt-6 text-xs tracking-wider uppercase underline underline-offset-2"
          >
            Back to Sign In
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <h1 className="text-sm font-semibold tracking-[0.25em] uppercase mb-8 text-center">
          Create Account
        </h1>

        <button
          onClick={signInWithGoogle}
          className="w-full border border-border py-2.5 text-xs tracking-wider uppercase hover:bg-secondary transition-colors mb-6"
        >
          Continue with Google
        </button>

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
          <Field
            label="Password"
            type="password"
            autoComplete="new-password"
            error={errors.password?.message}
            {...register('password')}
          />
          <Field
            label="Confirm Password"
            type="password"
            autoComplete="new-password"
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />

          {serverError && (
            <p className="text-xs text-red-400 text-center">{serverError}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 bg-primary text-background py-2.5 text-xs tracking-[0.2em] uppercase hover:opacity-80 transition-opacity disabled:opacity-50"
          >
            {loading ? 'Creating account…' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-xs text-muted mt-6">
          Already have an account?{' '}
          <Link href="/login" className="text-foreground underline underline-offset-2">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
