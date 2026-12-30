'use client'

import { Suspense, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Link from 'next/link'
import { authClient } from '@/lib/auth-client'
import { PasswordField, PasswordStrength, newPasswordSchema } from '@/components/PasswordFields'

const schema = z
  .object({ password: newPasswordSchema, confirmPassword: z.string() })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })
type FormData = z.infer<typeof schema>

function Message({ title, text, href, action }: { title: string; text: string; href: string; action: string }) {
  return (
    <div className="text-center">
      <h1 className="text-sm font-semibold tracking-[0.25em] uppercase mb-4">{title}</h1>
      <p className="text-sm text-muted leading-relaxed">{text}</p>
      <Link
        href={href}
        className="inline-block mt-6 text-xs tracking-wider uppercase underline underline-offset-2"
      >
        {action}
      </Link>
    </div>
  )
}

function ResetPasswordForm() {
  // The emailed link lands here with ?token=…, or ?error=… if it has expired
  const token = useSearchParams().get('token')
  const [status, setStatus] = useState<'form' | 'done' | 'invalid'>(token ? 'form' : 'invalid')
  const [serverError, setServerError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { password: '', confirmPassword: '' },
  })
  const [password, confirmPassword] = useWatch({ control, name: ['password', 'confirmPassword'] })

  async function onSubmit(data: FormData) {
    if (!token) return
    setServerError(null)
    const { error } = await authClient.resetPassword({ newPassword: data.password, token })
    if (!error) return setStatus('done')
    if (error.code === 'INVALID_TOKEN') return setStatus('invalid')
    setServerError(error.message ?? 'Something went wrong. Please try again.')
  }

  if (status === 'done') {
    return (
      <Message
        title="Password Updated"
        text="You can now sign in with your new password."
        href="/login"
        action="Sign In"
      />
    )
  }

  if (status === 'invalid') {
    return (
      <Message
        title="Link Expired"
        text="This reset link has expired or has already been used."
        href="/forgot-password"
        action="Send a New Link"
      />
    )
  }

  return (
    <>
      <h1 className="text-sm font-semibold tracking-[0.25em] uppercase mb-8 text-center">
        Choose a New Password
      </h1>
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <PasswordField
          label="New Password"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register('password')}
        >
          {password.length > 0 && <PasswordStrength value={password} confirmValue={confirmPassword} />}
        </PasswordField>
        <PasswordField
          label="Confirm Password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        {serverError && (
          <p role="alert" className="text-xs text-red-400 text-center">{serverError}</p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 bg-primary text-background py-2.5 text-xs tracking-[0.2em] uppercase hover:opacity-80 transition-opacity disabled:opacity-50"
        >
          {isSubmitting ? 'Saving…' : 'Save Password'}
        </button>
      </form>
    </>
  )
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4">
      <div className="w-full max-w-sm animate-fade-up">
        <Suspense>
          <ResetPasswordForm />
        </Suspense>
      </div>
    </div>
  )
}
