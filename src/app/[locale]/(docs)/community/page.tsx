import { MovedTo } from '@/components/nav/MovedTo'

// THE COMMUNITY PAGE IS GONE (29 November 2026). It was one sentence
// pointing at the PFC List forum; that link is a row of the About
// page's other projects now, so the stub sends a reader there.

export default function CommunityRedirect() {
  return (
    <MovedTo
      to="/about"
      what="The Community page"
      verb="is gone; the forum is listed on"
      label="About"
    />
  )
}
