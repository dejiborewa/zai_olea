import { getSessionCookie } from 'better-auth/cookies'
import { NextResponse, type NextRequest } from 'next/server'

// Optimistic check only: looks for the session cookie without hitting the
// database. Pages that need the user (e.g. /account) verify the session themselves.
export async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith('/account') && !getSessionCookie(request)) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    url.search = ''
    url.searchParams.set('next', request.nextUrl.pathname)
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/account/:path*'],
}
