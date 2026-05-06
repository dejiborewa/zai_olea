import { createHmac, timingSafeEqual } from 'crypto'
import { NextRequest, NextResponse } from 'next/server'
import { resend, FROM } from '@/lib/resend'
import { verificationEmail } from '@/emails/verification'

// Verify a Supabase auth-hook JWT (HS256, secret is the webhook signing secret)
function verifyHookJwt(token: string, secret: string): Record<string, unknown> | null {
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return null

    const [headerB64, payloadB64, sigB64] = parts
    const signingInput = `${headerB64}.${payloadB64}`

    const expected = createHmac('sha256', secret)
      .update(signingInput)
      .digest('base64url')

    const expectedBuf = Buffer.from(expected)
    const actualBuf   = Buffer.from(sigB64)

    if (expectedBuf.length !== actualBuf.length) return null
    if (!timingSafeEqual(expectedBuf, actualBuf)) return null

    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString())

    // Check expiry
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) return null

    return payload
  } catch {
    return null
  }
}

export async function POST(req: NextRequest) {
  const secret = process.env.SUPABASE_WEBHOOK_SECRET
  if (!secret) {
    return NextResponse.json({ error: 'Webhook secret not configured' }, { status: 500 })
  }

  // Supabase sends the JWT in the Authorization header
  const authHeader = req.headers.get('authorization') ?? ''
  const token = authHeader.replace(/^Bearer\s+/i, '')

  const payload = verifyHookJwt(token, secret)
  if (!payload) {
    return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 401 })
  }

  const { user, email_data } = payload as {
    user: { email: string }
    email_data: {
      token: string
      token_hash: string
      redirect_to: string
      email_action_type: string
      site_url: string
      verification_type?: string  // alias in some Supabase versions
    }
  }

  const verificationType = email_data.email_action_type ?? email_data.verification_type ?? 'signup'
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? email_data.site_url

  const confirmUrl = `${siteUrl}/auth/callback?token_hash=${email_data.token_hash}&type=${verificationType}&next=/account`

  const { subject, html } = verificationEmail({ confirmUrl, type: verificationType })

  const { error } = await resend.emails.send({
    from: FROM,
    to: user.email,
    subject,
    html,
  })

  if (error) {
    console.error('[send-email hook] Resend error:', error)
    return NextResponse.json({ error: 'Failed to send email' }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}
