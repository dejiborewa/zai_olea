export function verificationEmail({
  confirmUrl,
  type = 'signup',
}: {
  confirmUrl: string
  type?: string
}) {
  const subjects: Record<string, string> = {
    signup:       'Confirm your email — Zai Olea',
    recovery:     'Reset your password — Zai Olea',
    email_change: 'Confirm your new email — Zai Olea',
    invite:       "You've been invited — Zai Olea",
  }

  const headings: Record<string, string> = {
    signup:       'Confirm your email',
    recovery:     'Reset your password',
    email_change: 'Confirm your new email',
    invite:       "You've been invited",
  }

  const bodies: Record<string, string> = {
    signup:       'Thank you for creating an account with Zai Olea. Click the button below to verify your email address and complete your registration.',
    recovery:     'We received a request to reset your Zai Olea password. Click the button below to choose a new one.',
    email_change: 'Click the button below to confirm your new email address for your Zai Olea account.',
    invite:       'You have been invited to join Zai Olea. Click the button below to accept your invitation and set up your account.',
  }

  const ctaLabels: Record<string, string> = {
    signup:       'Verify Email',
    recovery:     'Reset Password',
    email_change: 'Confirm Email',
    invite:       'Accept Invitation',
  }

  const subject  = subjects[type]  ?? subjects.signup
  const heading  = headings[type]  ?? headings.signup
  const body     = bodies[type]    ?? bodies.signup
  const ctaLabel = ctaLabels[type] ?? ctaLabels.signup

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${subject}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Rubik:wght@300;400;500&display=swap');
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background-color: #fafaf8;
      color: #1a1a1a;
      font-family: 'Rubik', Arial, Helvetica, sans-serif;
      font-size: 14px;
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
    }
    .wrapper {
      max-width: 520px;
      margin: 0 auto;
      padding: 48px 24px;
    }
    .logo {
      font-size: 13px;
      font-weight: 500;
      letter-spacing: 0.25em;
      text-transform: uppercase;
      color: #1a1a1a;
      margin-bottom: 48px;
    }
    .card {
      border: 1px solid #e8e3dc;
      padding: 40px;
      background: #ffffff;
    }
    .label {
      font-size: 10px;
      letter-spacing: 0.2em;
      text-transform: uppercase;
      color: #6b6b6b;
      margin-bottom: 12px;
    }
    h1 {
      font-size: 22px;
      font-weight: 300;
      letter-spacing: -0.01em;
      color: #1a1a1a;
      margin-bottom: 16px;
    }
    p {
      font-size: 14px;
      color: #6b6b6b;
      line-height: 1.7;
      margin-bottom: 32px;
    }
    .cta {
      display: inline-block;
      background-color: #1a1a1a;
      color: #fafaf8 !important;
      text-decoration: none;
      font-size: 11px;
      font-weight: 500;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      padding: 14px 32px;
    }
    .divider {
      border: none;
      border-top: 1px solid #e8e3dc;
      margin: 32px 0;
    }
    .fallback {
      font-size: 12px;
      color: #6b6b6b;
    }
    .fallback a {
      color: #8b7355;
      word-break: break-all;
    }
    .footer {
      margin-top: 40px;
      font-size: 11px;
      color: #6b6b6b;
      text-align: center;
      line-height: 1.8;
    }
    .footer a {
      color: #6b6b6b;
    }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="logo">Zai Olea</div>

    <div class="card">
      <p class="label">Action required</p>
      <h1>${heading}</h1>
      <p>${body}</p>
      <a href="${confirmUrl}" class="cta">${ctaLabel}</a>

      <hr class="divider" />

      <p class="fallback">
        If the button doesn't work, copy and paste this link into your browser:<br />
        <a href="${confirmUrl}">${confirmUrl}</a>
      </p>
    </div>

    <div class="footer">
      This link expires in 24 hours and can only be used once.<br />
      If you didn't request this, you can safely ignore this email.<br /><br />
      &copy; ${new Date().getFullYear()} Zai Olea. All rights reserved.
    </div>
  </div>
</body>
</html>`

  return { subject, html }
}
