'use client'

import { useEffect, useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createBrowserSupabaseClient } from '@/lib/supabase'

type AuthorizationDetails = {
  authorization_id: string
  redirect_uri: string
  scope: string
  client: {
    id: string
    name: string
    uri: string
    logo_uri: string
  }
  user: {
    id: string
    email: string
  }
}

const SCOPE_LABELS: Record<string, string> = {
  openid: 'Verify your identity',
  email: 'Access your email address',
  profile: 'Access your profile information',
  phone: 'Access your phone number',
}

function ConsentForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const authorizationId = searchParams.get('authorization_id')

  const [details, setDetails] = useState<AuthorizationDetails | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [deciding, setDeciding] = useState(false)

  useEffect(() => {
    if (!authorizationId) {
      setError('Missing authorization ID.')
      setLoading(false)
      return
    }

    async function fetchDetails() {
      const supabase = createBrowserSupabaseClient()
      const { data: sessionData } = await supabase.auth.getSession()

      if (!sessionData.session) {
        router.replace(`/login?next=${encodeURIComponent(window.location.href)}`)
        return
      }

      const { data, error: detailsError } = await supabase.auth.oauth.getAuthorizationDetails(authorizationId!)

      if (detailsError) {
        setError(detailsError.message)
        setLoading(false)
        return
      }

      if ('redirect_url' in data) {
        window.location.assign(data.redirect_url)
        return
      }

      setDetails(data as AuthorizationDetails)
      setLoading(false)
    }

    fetchDetails()
  }, [authorizationId, router])

  async function handleApprove() {
    if (!authorizationId) return
    setDeciding(true)
    const supabase = createBrowserSupabaseClient()
    const { error: approveError } = await supabase.auth.oauth.approveAuthorization(authorizationId)
    if (approveError) {
      setError(approveError.message)
      setDeciding(false)
    }
    // On success, approveAuthorization auto-redirects
  }

  async function handleDeny() {
    if (!authorizationId) return
    setDeciding(true)
    const supabase = createBrowserSupabaseClient()
    const { error: denyError } = await supabase.auth.oauth.denyAuthorization(authorizationId)
    if (denyError) {
      setError(denyError.message)
      setDeciding(false)
    }
    // On success, denyAuthorization auto-redirects
  }

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <p className="text-sm text-muted">Loading…</p>
      </div>
    )
  }

  if (error && !details) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4">
        <div className="w-full max-w-sm text-center">
          <p className="text-sm text-red-400">{error}</p>
        </div>
      </div>
    )
  }

  if (!details) return null

  const scopes = details.scope.split(' ').filter(Boolean)

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8 gap-3">
          {details.client.logo_uri ? (
            <img
              src={details.client.logo_uri}
              alt={details.client.name}
              className="w-12 h-12 rounded object-contain"
            />
          ) : (
            <div className="w-12 h-12 rounded bg-secondary flex items-center justify-center text-lg font-semibold text-muted">
              {details.client.name.charAt(0).toUpperCase()}
            </div>
          )}
          <h1 className="text-sm font-semibold tracking-[0.25em] uppercase text-center">
            {details.client.name}
          </h1>
          {details.client.uri && (
            <p className="text-[10px] text-muted">{details.client.uri}</p>
          )}
        </div>

        <p className="text-xs text-muted text-center mb-6">
          This app is requesting access to your{' '}
          <span className="text-foreground font-medium">{details.user.email}</span>{' '}
          account.
        </p>

        {scopes.length > 0 && (
          <div className="border border-border p-4 mb-8">
            <p className="text-[10px] tracking-[0.2em] uppercase text-muted mb-3">
              Permissions requested
            </p>
            <ul className="flex flex-col gap-2">
              {scopes.map((scope) => (
                <li key={scope} className="flex items-start gap-2 text-xs">
                  <span className="text-tertiary mt-0.5">—</span>
                  <span>{SCOPE_LABELS[scope] ?? scope}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {error && (
          <p className="text-xs text-red-400 text-center mb-4">{error}</p>
        )}

        <div className="flex flex-col gap-3">
          <button
            onClick={handleApprove}
            disabled={deciding}
            className="bg-primary text-background py-2.5 text-xs tracking-[0.2em] uppercase hover:opacity-80 transition-opacity disabled:opacity-50"
          >
            {deciding ? 'Processing…' : 'Allow Access'}
          </button>
          <button
            onClick={handleDeny}
            disabled={deciding}
            className="border border-border py-2.5 text-xs tracking-[0.2em] uppercase hover:bg-secondary transition-colors disabled:opacity-50"
          >
            Deny
          </button>
        </div>

        <p className="text-center text-[10px] text-muted mt-6 leading-relaxed">
          You can revoke access at any time from your account settings.
        </p>
      </div>
    </div>
  )
}

export default function OAuthConsentPage() {
  return (
    <Suspense>
      <ConsentForm />
    </Suspense>
  )
}
