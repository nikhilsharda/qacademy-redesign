import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import '../people/people.css'
import LIFE_HTML from '../people/life.html?raw'
import { initCommon } from '../people/common'
import { initLife } from '../people/life'
import { useMeta } from '../lib/meta'

// The Life at Q Academy page from qacademy-careers, inside the site's header and footer.
export default function Life() {
  useMeta('Life at Q Academy', 'How the Q Academy team works: the five questions behind our values, the habits that shape our days, a day by team and your first 90 days.')
  const ref = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()

  useEffect(() => {
    const root = ref.current!
    const ac = new AbortController()
    root.innerHTML = `<div class="qa-main">${LIFE_HTML}</div>`
    const ctx = initCommon(root, ac.signal, navigate)
    initLife(root, ctx)
    ctx.observe()
    return () => ac.abort()
  }, [navigate])

  return <div ref={ref} className="qa-people" />
}
