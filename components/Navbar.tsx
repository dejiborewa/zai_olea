import Link from 'next/link'
import CartIcon from './CartIcon'
import { createServerSupabaseClient } from '@/lib/supabase.server'
import { logout } from '@/app/actions/auth'

export default async function Navbar() {
  const supabase = await createServerSupabaseClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="text-sm font-semibold tracking-[0.25em] uppercase"
        >
          Zai Olea
        </Link>

        <nav className="hidden sm:flex items-center gap-8">
          <Link
            href="/"
            className="text-xs tracking-wider uppercase text-muted hover:text-foreground transition-colors"
          >
            Home
          </Link>
          <Link
            href="/shop"
            className="text-xs tracking-wider uppercase text-muted hover:text-foreground transition-colors"
          >
            Shop
          </Link>
        </nav>

        <div className="flex items-center gap-4">
          {user ? (
            <>
              <Link
                href="/account"
                className="text-xs tracking-wider uppercase text-muted hover:text-foreground transition-colors"
              >
                Account
              </Link>
              <form action={logout} className="flex items-center">
                <button
                  type="submit"
                  className="text-xs tracking-wider uppercase text-muted hover:text-foreground transition-colors"
                >
                  Logout
                </button>
              </form>
            </>
          ) : (
            <Link
              href="/login"
              className="text-xs tracking-wider uppercase text-muted hover:text-foreground transition-colors"
            >
              Login
            </Link>
          )}
          <CartIcon />
        </div>
      </div>
    </header>
  )
}
