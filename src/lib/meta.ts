import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

const SITE = 'Q Academy'
const ORIGIN = 'https://qacademy.ca'
const DEFAULT_DESC = 'Live online and self-paced courses in Canada: IT, data, cloud, cyber security, Microsoft and business, plus a separate finance track.'

function setMeta(attr: 'name' | 'property', key: string, value: string) {
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!tag) {
    tag = document.createElement('meta')
    tag.setAttribute(attr, key)
    document.head.appendChild(tag)
  }
  tag.content = value
}

/** Sets title, description, canonical and Open Graph tags for a page. */
export function useMeta(title: string, description = DEFAULT_DESC) {
  const { pathname } = useLocation()
  useEffect(() => {
    const full = title.includes(SITE) ? title : `${title} | ${SITE}`
    const url = ORIGIN + pathname
    document.title = full
    setMeta('name', 'description', description)
    setMeta('property', 'og:title', full)
    setMeta('property', 'og:description', description)
    setMeta('property', 'og:url', url)
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!link) {
      link = document.createElement('link')
      link.rel = 'canonical'
      document.head.appendChild(link)
    }
    link.href = url
  }, [title, description, pathname])
}

/** Marks the current page noindex while mounted, reusing any existing robots meta tag. */
export function useNoIndex(enabled = true) {
  useEffect(() => {
    if (!enabled) return
    let tag = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]')
    const existed = !!tag
    const prev = tag?.content ?? ''
    if (!tag) {
      tag = document.createElement('meta')
      tag.name = 'robots'
      document.head.appendChild(tag)
    }
    tag.content = 'noindex'
    return () => {
      if (existed) tag.content = prev
      else tag.remove()
    }
  }, [enabled])
}

/** Adds page-specific JSON-LD (Course, BreadcrumbList, FAQPage) and removes it on unmount. */
export function useJsonLd(data: object | null) {
  const json = data ? JSON.stringify(data) : ''
  useEffect(() => {
    if (!json) return
    const el = document.createElement('script')
    el.type = 'application/ld+json'
    el.dataset.page = '1'
    el.text = json
    document.head.appendChild(el)
    return () => el.remove()
  }, [json])
}
