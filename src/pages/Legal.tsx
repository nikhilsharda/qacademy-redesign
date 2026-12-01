import { Link } from 'react-router-dom'
import { Container, PageHeader } from '../components/ui'
import { LEGAL, type LegalDoc } from '../data/legal'
import { formatDate } from '../lib/blog'
import { useMeta } from '../lib/meta'

export default function Legal({ doc }: { doc: LegalDoc }) {
  useMeta(doc.title.charAt(0).toUpperCase() + doc.title.slice(1), doc.summary)
  const id = (h: string) => h.toLowerCase().replace(/[^a-z]+/g, '-')
  return (
    <>
      <PageHeader eyebrow="Policies" title={doc.title.charAt(0).toUpperCase() + doc.title.slice(1)} intro={doc.summary}>
        <p className="mt-6 text-sm text-muted">Last updated {formatDate(doc.updated)}</p>
      </PageHeader>
      <Container className="grid gap-12 py-14 lg:grid-cols-[15rem_1fr]">
        <aside className="lg:sticky lg:top-40 lg:self-start">
          <h2 className="text-sm font-semibold text-muted">On this page</h2>
          <ul className="mt-3 space-y-1.5 text-[15px]">
            {doc.sections.map((s) => (
              <li key={s.heading}>
                <a href={`#${id(s.heading)}`} className="text-ink-2 hover:text-accent-text">{s.heading}</a>
              </li>
            ))}
          </ul>
          <h2 className="mt-8 text-sm font-semibold text-muted">Other policies</h2>
          <ul className="mt-3 space-y-1.5 text-[15px]">
            {LEGAL.filter((d) => d.slug !== doc.slug).map((d) => (
              <li key={d.slug}>
                <Link to={`/${d.slug}`} className="text-ink-2 hover:text-accent-text">{d.title.charAt(0).toUpperCase() + d.title.slice(1)}</Link>
              </li>
            ))}
          </ul>
        </aside>
        <div className="max-w-[70ch] space-y-10">
          {doc.sections.map((s, i) => (
            <section key={s.heading} id={id(s.heading)} className="scroll-mt-40">
              <h2 className="text-xl font-semibold tracking-tight">
                <span className="mr-2 tabular-nums text-muted">{i + 1}.</span>
                {s.heading}
              </h2>
              <div className="mt-3 space-y-3 leading-relaxed text-ink-2">
                {s.body.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </Container>
    </>
  )
}
