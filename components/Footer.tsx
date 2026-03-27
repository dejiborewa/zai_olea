import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-border py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col items-center gap-6 sm:flex-row sm:justify-between">
          <span className="text-xs font-semibold tracking-[0.25em] uppercase">
            Zai Olea
          </span>
          <p className="text-xs text-muted text-center">
            Crafted for the senses. &copy; {new Date().getFullYear()} Zai Olea.
          </p>
          <nav className="flex gap-6 text-xs text-muted">
            <Link
              href="/shop"
              className="hover:text-foreground transition-colors"
            >
              Shop
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  )
}
