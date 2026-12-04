import { useEffect, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, CheckCircle, CircleNotch, CreditCard, LockSimple, ShoppingCart, Tag, Trash, WarningCircle, X } from '@phosphor-icons/react'
import { Container, LinkButton } from '../components/ui'
import { applyCoupon, CartError, checkout, completeStripe, finishOrder, removeCoupon, removeFromCart, useCart, type LastOrder, type PayMethod } from '../lib/cart'
import { STUDENT_LOGIN } from '../lib/lms'
import { useMeta } from '../lib/meta'
import { track } from '../lib/analytics'
import PhoneField from '../components/PhoneField'
import { COUNTRIES } from '../data/countries'
import { emailError, fullPhone, phoneError, useFieldErrors } from '../lib/validate'

const field = 'mt-2 block w-full rounded-[10px] border border-line bg-bg px-3.5 py-3 text-[15px] text-ink placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25'
const label = 'text-sm font-medium text-ink'

/** Cart, coupon and payment pages are for the visitor only: keep them out of search. */
function useNoIndex() {
  useEffect(() => {
    const tag = document.createElement('meta')
    tag.name = 'robots'
    tag.content = 'noindex'
    document.head.appendChild(tag)
    return () => tag.remove()
  }, [])
}

const money = (n: number) => new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' }).format(n)
const errText = (e: unknown) => (e instanceof CartError ? e.message : 'Something went wrong. Please try again.')

export default function Cart() {
  useMeta('Your cart')
  useNoIndex()
  const cart = useCart()
  const [busyKey, setBusyKey] = useState('')
  const [error, setError] = useState('')
  const [code, setCode] = useState('')

  async function run(key: string, fn: () => Promise<unknown>) {
    setBusyKey(key)
    setError('')
    try {
      await fn()
    } catch (e) {
      setError(errText(e))
    } finally {
      setBusyKey('')
    }
  }

  return (
    <section className="pb-24 pt-44 sm:pt-48">
      <Container>
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Your cart</h1>
        {!cart.items.length ? (
          <div className="mt-10 flex max-w-xl flex-col items-start gap-4 rounded-2xl border border-line bg-surface p-8">
            <ShoppingCart size={32} className="text-accent-text" />
            <p className="text-lg text-ink-2">Your cart is empty. Find a course and choose Add to cart to enrol online.</p>
            <LinkButton to="/courses">
              Browse courses <ArrowRight size={16} weight="bold" />
            </LinkButton>
          </div>
        ) : (
          <div className="mt-10 grid items-start gap-10 lg:grid-cols-[1fr_26rem]">
            <div className="min-w-0">
              <ul className="divide-y divide-line border-y border-line">
                {cart.items.map((i) => (
                  <li key={i.key} className="flex items-start justify-between gap-4 py-5">
                    <div className="min-w-0">
                      {i.slug ? (
                        <Link to={`/courses/${i.slug}`} className="text-lg font-semibold hover:text-accent-text">
                          {i.name}
                        </Link>
                      ) : (
                        <p className="text-lg font-semibold">{i.name}</p>
                      )}
                      <p className="mt-1 text-sm text-muted">Course enrolment · 1 seat</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="font-semibold tabular-nums">{money(i.lineTotal)}</span>
                      <button
                        type="button"
                        onClick={() => run(i.key, () => removeFromCart(i.key))}
                        disabled={!!busyKey}
                        aria-label={`Remove ${i.name}`}
                        className="flex size-11 items-center justify-center rounded-full text-muted hover:bg-surface-2 hover:text-ink disabled:opacity-50"
                      >
                        {busyKey === i.key ? <CircleNotch size={18} className="animate-spin" /> : <Trash size={18} />}
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              <form
                className="mt-6 flex max-w-md items-end gap-2"
                onSubmit={(e) => {
                  e.preventDefault()
                  if (code.trim()) run('coupon', () => applyCoupon(code).then(() => setCode('')))
                }}
              >
                <div className="flex-1">
                  <label htmlFor="coupon" className={label}>
                    Promo code
                  </label>
                  <input id="coupon" value={code} onChange={(e) => setCode(e.target.value)} autoComplete="off" className={field} />
                </div>
                <button type="submit" disabled={!!busyKey || !code.trim()} className="min-h-[3.1rem] rounded-[10px] border border-line bg-surface px-4 font-semibold hover:border-ink-2/40 disabled:opacity-50">
                  {busyKey === 'coupon' ? <CircleNotch size={18} className="animate-spin" /> : 'Apply'}
                </button>
              </form>
              {cart.coupons.length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {cart.coupons.map((c) => (
                    <li key={c.code} className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft py-1 pl-3 pr-1 text-sm font-medium text-accent-text">
                      <Tag size={14} /> {c.code.toUpperCase()}
                      <button type="button" onClick={() => run('coupon', () => removeCoupon(c.code))} aria-label={`Remove code ${c.code}`} className="flex size-7 items-center justify-center rounded-full hover:bg-white/50">
                        <X size={12} weight="bold" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {error && (
                <p role="alert" className="mt-4 flex items-start gap-2 text-[#b42318]">
                  <WarningCircle size={20} className="mt-0.5 shrink-0" /> {error}
                </p>
              )}

              <dl className="mt-8 max-w-md space-y-2 text-[15px]">
                <div className="flex justify-between"><dt className="text-ink-2">Subtotal</dt><dd className="tabular-nums">{money(cart.subtotal)}</dd></div>
                {cart.discount > 0 && <div className="flex justify-between"><dt className="text-ink-2">Discount</dt><dd className="tabular-nums">-{money(cart.discount)}</dd></div>}
                <div className="flex justify-between border-t border-line pt-3 text-lg font-semibold"><dt>Total (CAD)</dt><dd className="tabular-nums">{money(cart.total)}</dd></div>
                <p className="text-sm text-muted">Any applicable tax is shown on the payment page before you pay.</p>
              </dl>
            </div>

            <CheckoutForm total={cart.total} />
          </div>
        )}
      </Container>
    </section>
  )
}

function CheckoutForm({ total }: { total: number }) {
  const [method, setMethod] = useState<PayMethod>('stripe')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [agree, setAgree] = useState(false)
  const { errors, setErrors, onType, onLeave } = useFieldErrors<'name' | 'email' | 'phone'>()
  const [country, setCountry] = useState('CA')
  const [dialIso, setDialIso] = useState('CA')
  const [phone, setPhone] = useState('')
  const fieldErr = (k: 'name' | 'email') => errors[k] && <p id={`co-${k}-error`} role="alert" className="mt-1.5 text-sm text-[#b42318] dark:text-[#ff8f86]">{errors[k]}</p>
  const aria = (k: 'name' | 'email') => ({ 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `co-${k}-error` : undefined })

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const d = new FormData(form)
    const b = { name: String(d.get('name') ?? '').trim(), email: String(d.get('email') ?? '').trim(), phone: fullPhone(phone, dialIso), country }
    const next = { name: b.name ? undefined : 'Enter your full name.', email: emailError(b.email) || undefined, phone: phoneError(phone, dialIso) || undefined }
    setErrors(next)
    const bad = (['name', 'email', 'phone'] as const).find((k) => next[k])
    if (bad) {
      form.querySelector<HTMLElement>(`#co-${bad}`)?.focus()
      return setError('')
    }
    if (!agree) return setError('Please accept the terms and the refund policy to continue.')
    setBusy(true)
    setError('')
    try {
      await checkout(b, method)
    } catch (err) {
      setError(errText(err))
      setBusy(false)
    }
  }

  const option = (m: PayMethod, title: string, note: string) => (
    <label className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 ${method === m ? 'border-accent bg-accent-soft/50' : 'border-line'}`}>
      <input type="radio" name="method" value={m} checked={method === m} onChange={() => setMethod(m)} className="mt-1 accent-[var(--accent)]" />
      <span>
        <span className="block font-semibold">{title}</span>
        <span className="block text-sm text-ink-2">{note}</span>
      </span>
    </label>
  )

  return (
    <form noValidate onSubmit={onSubmit} className="rounded-2xl border border-line bg-surface p-6 shadow-[0_24px_50px_-36px_rgba(12,35,64,0.5)] lg:sticky lg:top-40">
      <h2 className="text-xl font-semibold">Checkout</h2>
      <p className="mt-1 text-sm text-ink-2">Use the email you want your course access sent to. <Link to="/how-to-enrol" className="text-accent-text underline underline-offset-4">How it works</Link></p>
      <div className="mt-5 space-y-4">
        <div>
          <label htmlFor="co-name" className={label}>Full name</label>
          <input id="co-name" name="name" autoComplete="name" className={field} {...aria('name')} onChange={(e) => onType('name', e.target.value, () => '')} />
          {fieldErr('name')}
        </div>
        <div>
          <label htmlFor="co-email" className={label}>Email</label>
          <input id="co-email" name="email" type="email" autoComplete="email" className={field} {...aria('email')} onChange={(e) => onType('email', e.target.value, () => emailError(e.target.value))} onBlur={(e) => onLeave('email', e.target.value, () => emailError(e.target.value))} />
          {fieldErr('email')}
        </div>
        <PhoneField
          id="co-phone"
          label="Mobile number"
          iso={dialIso}
          onIso={(iso) => {
            setDialIso(iso)
            if (phone) onLeave('phone', phone, () => phoneError(phone, iso))
          }}
          value={phone}
          onValue={(p) => {
            setPhone(p)
            onType('phone', p, () => phoneError(p, dialIso))
          }}
          onBlur={() => onLeave('phone', phone, () => phoneError(phone, dialIso))}
          error={errors.phone}
        />
        <div>
          <label htmlFor="co-country" className={label}>Country</label>
          <select id="co-country" name="country" autoComplete="country" value={country} onChange={(e) => { setCountry(e.target.value); if (!phone) setDialIso(e.target.value) }} className={field}>
            {COUNTRIES.map((c) => (
              <option key={c.iso} value={c.iso}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      <fieldset className="mt-6">
        <legend className={label}>Pay with</legend>
        <div className="mt-2 space-y-2">
          {option('stripe', 'Card (Stripe)', 'Visa, Mastercard, Amex, Apple Pay and Google Pay')}
          {option('razorpay', 'Razorpay', 'Cards, UPI and net banking')}
        </div>
      </fieldset>

      <label className="mt-5 flex items-start gap-3 text-sm text-ink-2">
        <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 size-4 accent-[var(--accent)]" />
        <span>
          I accept the <Link to="/terms-and-conditions" className="text-accent-text underline underline-offset-4">terms</Link> and the{' '}
          <Link to="/cancellations-refund" className="text-accent-text underline underline-offset-4">cancellations and refunds policy</Link>.
        </span>
      </label>

      {error && (
        <p role="alert" className="mt-4 flex items-start gap-2 text-sm text-[#b42318]">
          <WarningCircle size={18} className="mt-0.5 shrink-0" /> {error}
        </p>
      )}

      <button type="submit" disabled={busy} className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-accent px-6 text-[15px] font-semibold text-on-accent hover:bg-accent-hover active:scale-[0.98] disabled:opacity-70">
        {busy ? <CircleNotch size={18} className="animate-spin" /> : <LockSimple size={18} weight="bold" />}
        Pay {money(total)}
      </button>
      <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-sm text-muted">
        <CreditCard size={15} /> You pay on the secure {method === 'stripe' ? 'Stripe' : 'Razorpay'} page.
      </p>
    </form>
  )
}

function Result({ ok, order }: { ok: boolean; order: LastOrder | null }) {
  return (
    <section className="pb-24 pt-44 sm:pt-48">
      <Container>
        <div className="max-w-xl rounded-2xl border border-line bg-surface p-8">
          {ok ? <CheckCircle size={40} weight="fill" className="text-accent" /> : <WarningCircle size={40} weight="fill" className="text-[#b42318]" />}
          <h1 className="mt-4 text-3xl font-semibold tracking-tight">{ok ? 'You are enrolled' : 'Your payment did not go through'}</h1>
          <p className="mt-3 text-lg leading-relaxed text-ink-2">
            {ok
              ? `Thank you. Your course access details are on their way to ${order?.email ?? 'your email'}. Sign in to your student dashboard in your browser to start learning.`
              : 'No money was taken. Your cart is saved, so you can try again or choose another way to pay.'}
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            {ok ? (
              <a href={STUDENT_LOGIN} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-accent px-5 font-semibold text-on-accent hover:bg-accent-hover">
                Go to your dashboard <ArrowRight size={16} weight="bold" />
              </a>
            ) : (
              <LinkButton to="/cart">Back to cart</LinkButton>
            )}
            <LinkButton to="/contact-us" variant="secondary">Talk to an advisor</LinkButton>
          </div>
          {order && <p className="mt-6 text-sm text-muted">Order reference {order.orderId}</p>}
        </div>
      </Container>
    </section>
  )
}

export function CheckoutSuccess() {
  useMeta('Enrolment confirmed')
  useNoIndex()
  const [params] = useSearchParams()
  const [state, setState] = useState<{ done: boolean; order: LastOrder | null }>({ done: false, order: null })
  useEffect(() => {
    const sid = params.get('session_id')
    const p = sid ? completeStripe(sid) : Promise.resolve(finishOrder())
    p.then((order) => {
      if (order) track('purchase', { transaction_id: order.orderId, currency: 'CAD', payment_type: order.method })
      setState({ done: true, order })
    }).catch(() => setState({ done: true, order: finishOrder() }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  if (!state.done)
    return (
      <section className="flex min-h-[70dvh] items-center justify-center pt-40" aria-busy="true">
        <CircleNotch size={32} className="animate-spin text-accent" />
        <span className="sr-only">Confirming your payment</span>
      </section>
    )
  return <Result ok order={state.order} />
}

export function CheckoutFailed() {
  useMeta('Payment not completed')
  useNoIndex()
  return <Result ok={false} order={null} />
}
