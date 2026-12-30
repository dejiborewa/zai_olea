// Server-only: the "forgot password" email.
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { renderTemplate } from '@/lib/email-template'
import { FROM, resend } from '@/lib/resend'

// next.config.ts lists this folder so the file is included when deployed
const TEMPLATE = join(process.cwd(), 'emails', 'password-reset.html')

/** Never throws: runs after the response, so a failure can only be logged */
export async function sendPasswordReset(to: string, url: string): Promise<void> {
  try {
    const html = renderTemplate(
      await readFile(TEMPLATE, 'utf8'),
      { url, year: String(new Date().getFullYear()) },
      {}
    )
    const { error } = await resend.emails.send({
      from: FROM,
      to,
      subject: 'Reset your password — Zai Olea',
      html,
    })
    if (error) throw new Error(error.message)
  } catch (err) {
    console.error('[auth] password reset email was not sent:', err)
  }
}
