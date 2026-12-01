// Shared behaviour for the Life and Careers pages (ported from qacademy-careers/common.js):
// scroll reveals, count-ups, toast, sharing and in-app links. Everything is torn down when the
// page unmounts, through the AbortSignal passed in.

export type PeopleCtx = {
  signal: AbortSignal
  navigate: (to: string) => void
  toast: (msg: string, icon?: string) => void
  share: (channel: string, url: string, text: string) => void
  shareUrl: (path: string, hash?: string) => string
  store: { get(k: string): string | null; set(k: string, v: string): void; del(k: string): void }
  /** Start the reveal and count-up observers. Call after the page script has built its DOM. */
  observe: () => void
}

export const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export function initCommon(root: HTMLElement, signal: AbortSignal, navigate: (to: string) => void): PeopleCtx {
  const store = {
    get(k: string) { try { return localStorage.getItem(k) } catch { return null } },
    set(k: string, v: string) { try { localStorage.setItem(k, v) } catch { /* private mode */ } },
    del(k: string) { try { localStorage.removeItem(k) } catch { /* private mode */ } },
  }

  // Internal links in the ported markup go through the router instead of reloading the page.
  root.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest('a')
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target) return
    const href = a.getAttribute('href') || ''
    if (!href.startsWith('/')) return
    e.preventDefault()
    navigate(href)
  }, { signal })

  // Toast lives in its own fixed host so no page transform can trap it.
  let host: HTMLDivElement | null = null
  let timer: number | undefined
  const toast = (msg: string, icon = 'ph-check-circle') => {
    if (signal.aborted) return
    if (!host) {
      host = document.createElement('div')
      host.className = 'qa-people qa-overlays'
      host.innerHTML = '<div class="toast" role="status"></div>'
      document.body.appendChild(host)
    }
    const t = host.firstElementChild as HTMLElement
    t.innerHTML = `<i class="ph ${icon}"></i><span></span>`
    t.querySelector('span')!.textContent = msg
    t.classList.add('show')
    clearTimeout(timer)
    timer = window.setTimeout(() => t.classList.remove('show'), 2600)
  }

  const shareUrl = (path: string, hash?: string) => location.origin + path + (hash ? `#${hash}` : '')
  const share = (channel: string, url: string, text: string) => {
    const u = encodeURIComponent(url), tx = encodeURIComponent(text)
    const map: Record<string, string> = {
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`,
      x: `https://twitter.com/intent/tweet?text=${tx}&url=${u}`,
      whatsapp: `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
      email: `mailto:?subject=${tx}&body=${encodeURIComponent(`${text}\n\n${url}`)}`,
    }
    if (channel === 'copy') {
      const done = () => toast('Link copied')
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, () => prompt('Copy this link', url))
      else prompt('Copy this link', url)
      return
    }
    if (channel === 'native') {
      if (navigator.share) navigator.share({ title: text, url }).catch(() => {})
      else share('copy', url, text)
      return
    }
    if (channel === 'email') { location.href = map.email; return }
    window.open(map[channel], '_blank', 'noopener,width=640,height=640')
  }

  const observe = () => {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target) } })
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' })
    root.querySelectorAll('.reveal').forEach((el) => io.observe(el))

    const reduce = reduceMotion()
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return
        const el = en.target as HTMLElement
        cio.unobserve(el)
        const end = +el.dataset.count!, suffix = el.dataset.suffix || '', plain = el.dataset.plain === '1'
        const fmt = (n: number) => (plain ? String(n) : n.toLocaleString('en-CA')) + suffix
        if (reduce) { el.textContent = fmt(end); return }
        const start = plain ? Math.max(0, end - 11) : 0, t0 = performance.now(), dur = 1400
        const tick = (t: number) => {
          if (signal.aborted) return
          const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4)
          el.textContent = fmt(Math.round(start + (end - start) * e))
          if (p < 1) requestAnimationFrame(tick)
        }
        tick(t0)
      })
    }, { threshold: 0.6 })
    root.querySelectorAll('[data-count]').forEach((el) => cio.observe(el))

    signal.addEventListener('abort', () => { io.disconnect(); cio.disconnect() })
  }

  signal.addEventListener('abort', () => { clearTimeout(timer); host?.remove() })
  return { signal, navigate, toast, share, shareUrl, store, observe }
}
