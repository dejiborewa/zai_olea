// Server-only Better Auth instance. Never import from Client Components —
// use lib/auth-client.ts there instead.
import { betterAuth } from 'better-auth'
import { nextCookies } from 'better-auth/next-js'
import { pool } from './db'
import { resend, FROM } from './resend'
import { verificationEmail } from '@/emails/verification'

const googleClientId = process.env.GOOGLE_CLIENT_ID
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET

// BETTER_AUTH_SECRET and BETTER_AUTH_URL are read from the environment automatically.
export const auth = betterAuth({
  database: pool,

  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    minPasswordLength: 8,
  },

  emailVerification: {
    sendOnSignUp: true,
    sendOnSignIn: true,
    autoSignInAfterVerification: true,
    async sendVerificationEmail({ user, url }) {
      const { subject, html } = verificationEmail({ confirmUrl: url, type: 'signup' })
      const { error } = await resend.emails.send({ from: FROM, to: user.email, subject, html })
      if (error) {
        console.error('[auth] Failed to send verification email:', error)
        throw new Error('Failed to send verification email')
      }
    },
  },

  socialProviders:
    googleClientId && googleClientSecret
      ? { google: { clientId: googleClientId, clientSecret: googleClientSecret } }
      : {},

  // Lets Server Actions (e.g. logout) set and clear auth cookies.
  plugins: [nextCookies()],
})

export type Session = typeof auth.$Infer.Session
