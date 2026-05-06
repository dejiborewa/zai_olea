'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

export function useConfirmLeave(active: boolean) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [pendingHref, setPendingHref] = useState<string | null>(null)

  // Intercept all outgoing anchor clicks (including Navbar links)
  useEffect(() => {
    if (!active) return

    function handleClick(e: MouseEvent) {
      const anchor = (e.target as HTMLElement).closest('a')
      if (!anchor) return

      const href = anchor.getAttribute('href')
      if (!href) return

      // Allow links that stay within checkout
      if (href.startsWith('/checkout')) return

      // Allow external links (open normally)
      if (href.startsWith('http') || href.startsWith('//')) return

      e.preventDefault()
      e.stopPropagation()
      setPendingHref(href)
      setOpen(true)
    }

    document.addEventListener('click', handleClick, true)
    return () => document.removeEventListener('click', handleClick, true)
  }, [active])

  // Intercept browser refresh / tab close
  useEffect(() => {
    if (!active) return

    function handleBeforeUnload(e: BeforeUnloadEvent) {
      e.preventDefault()
    }

    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [active])

  function onStay() {
    setOpen(false)
    setPendingHref(null)
  }

  function onLeave() {
    if (pendingHref) router.push(pendingHref)
    setOpen(false)
    setPendingHref(null)
  }

  return { open, onStay, onLeave }
}
