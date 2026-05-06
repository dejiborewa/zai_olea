'use client'

import { useState } from 'react'
import { createBrowserSupabaseClient } from '@/lib/supabase'

export default function GoogleAuthButton({ next }: { next?: string }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleClick() {
    setLoading(true)
    setError(null)
    const supabase = createBrowserSupabaseClient()
    const callbackUrl = new URL(`${window.location.origin}/auth/callback`)
    if (next) callbackUrl.searchParams.set('next', next)
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: callbackUrl.toString(),
      },
    })
    if (oauthError) {
      setError(oauthError.message)
    }
    setLoading(false)
  }

  return (
    <>
    <button
      type="button"
      onClick={handleClick}
      disabled={loading}
      className="w-full flex items-center justify-center gap-3 border border-border py-2.5 text-xs tracking-wider uppercase hover:bg-secondary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {loading ? (
        <svg
          className="h-4 w-4 animate-spin text-muted"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
          />
        </svg>
      ) : (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 48 48"
          className="h-4 w-4 shrink-0"
          aria-hidden="true"
        >
          <path fill="#EA4335" d="M24 9.5c3.14 0 5.95 1.08 8.17 2.85l6.08-6.08C34.46 3.1 29.52 1 24 1 14.82 1 7.04 6.48 3.56 14.28l7.08 5.5C12.36 13.38 17.7 9.5 24 9.5z" />
          <path fill="#4285F4" d="M46.52 24.5c0-1.64-.15-3.22-.42-4.75H24v9h12.7c-.55 2.98-2.22 5.5-4.73 7.18l7.28 5.65C43.52 37.38 46.52 31.4 46.52 24.5z" />
          <path fill="#FBBC05" d="M10.64 28.22A14.6 14.6 0 019.5 24c0-1.48.25-2.9.64-4.22l-7.08-5.5A23.9 23.9 0 001 24c0 3.86.92 7.5 2.56 10.72l7.08-6.5z" />
          <path fill="#34A853" d="M24 47c5.52 0 10.16-1.83 13.55-4.97l-7.28-5.65c-1.83 1.23-4.17 1.95-6.27 1.95-6.3 0-11.64-3.88-13.36-9.28l-7.08 6.5C7.04 41.52 14.82 47 24 47z" />
        </svg>
      )}
      {loading ? 'Redirecting…' : 'Continue with Google'}
    </button>
    {error && <p className="text-xs text-red-400 text-center mt-2">{error}</p>}
  </>
  )
}
