import { useEffect } from 'react'
import { ArrowRight } from '@phosphor-icons/react'
import { Container, LinkButton } from '../components/ui'
import { useMeta } from '../lib/meta'

export default function NotFound() {
  useMeta('Page not found')
  // Keep unknown URLs out of search results; the static 404.html is also served with a 404 status.
  useEffect(() => {
    const tag = document.createElement('meta')
    tag.name = 'robots'
    tag.content = 'noindex'
    document.head.appendChild(tag)
    return () => tag.remove()
  }, [])
  return (
    <Container className="flex min-h-[70dvh] flex-col items-start justify-center pb-20 pt-48">
      <p className="text-sm font-semibold tabular-nums text-accent-text">404</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">This page has moved or no longer exists.</h1>
      <p className="mt-4 max-w-[52ch] text-lg leading-relaxed text-ink-2">Try the course catalogue, or go back to the home page.</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <LinkButton to="/courses">
          Browse courses <ArrowRight size={16} weight="bold" />
        </LinkButton>
        <LinkButton to="/" variant="secondary">
          Home page
        </LinkButton>
      </div>
    </Container>
  )
}
