// Server-only Supabase client — imports next/headers, do NOT import in Client Components.
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

// SSR-aware server client — use in Server Components, Server Actions, and Route Handlers.
// cookies() is async in Next.js 16.
export async function createServerSupabaseClient() {
  const cookieStore = await cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options)
            })
          } catch {
            // setAll called from a Server Component — safe to ignore,
            // proxy will handle session refresh.
          }
        },
      },
    }
  )
}
