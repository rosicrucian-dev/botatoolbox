'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

// Resets scroll to the top on every route change. Next.js App Router's
// default scroll-to-top via <Link> usually handles this, but our
// Navigation wraps Link in headlessui's CloseButton (which closes the
// mobile-nav dialog on click) — and that interaction can race with the
// router's scroll reset. This watches pathname and forces top, which is
// what users expect when clicking into a new page from the sidebar.
//
// Doesn't run on same-page hash navigation (e.g. /docs#section) — the
// pathname does not change, and Next.js handles those itself. A link
// INTO another page at an anchor does change the pathname, so it lands
// on the anchor instead of the top: forcing the top there left the
// reader at the head of a long list (2 December 2026, when Memorization's
// index, since gone, was linked into at a table's quizzes).
export function ScrollToTop() {
  const pathname = usePathname()
  useEffect(() => {
    if (typeof window === 'undefined') return
    const id = decodeURIComponent(window.location.hash.slice(1))
    const target = id ? document.getElementById(id) : null
    if (target) target.scrollIntoView({ behavior: 'instant', block: 'start' })
    else window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname])
  return null
}
