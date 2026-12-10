import { useEffect, useState, type FormEvent } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { ArrowRight, CheckCircle, CircleNotch, CreditCard, LockSimple, ShoppingCart, Tag, Trash, WarningCircle, X } from '@phosphor-icons/react'
import { Container, LinkButton } from '../components/ui'
import { applyCoupon, CartError, checkout, completeStripe, lastOrder, removeCoupon, removeFromCart, useCart, type LastOrder } from '../lib/cart'
import { useCatalog } from '../lib/catalog'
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
  const { COURSES } = useCatalog()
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
          <div className="mt-10 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_24rem]">
            <div className="min-w-0">
              <ul className="divide-y divide-line border-y border-line">
                {cart.items.map((i) => {
                  const image = COURSES.find((c) => c.productId === i.productId)?.image
                  return (
                    <li key={i.key} className="flex items-start justify-between gap-4 py-5">
                      <div className="flex min-w-0 items-start gap-4">
                        {image && <img src={image} alt="" loading="lazy" decoding="async" className="size-20 shrink-0 rounded-xl bg-surface-2 object-cover" />}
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
                  )
                })}
              </ul>
            </div>

            <aside className="rounded-2xl border border-line bg-surface p-6 lg:sticky lg:top-40">
              <form
                className="flex items-end gap-2"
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
                <ul className="mt-4 flex flex-wrap gap-2">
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

              <dl className="mt-6 space-y-2 text-[15px]">
                <div className="flex justify-between"><dt className="text-ink-2">Subtotal</dt><dd className="tabular-nums">{money(cart.subtotal)}</dd></div>
                {cart.discount > 0 && <div className="flex justify-between"><dt className="text-ink-2">Discount</dt><dd className="tabular-nums">-{money(cart.discount)}</dd></div>}
                <div className="flex justify-between border-t border-line pt-3 text-lg font-semibold"><dt>Total (CAD)</dt><dd className="tabular-nums">{money(cart.total)}</dd></div>
                <p className="text-sm text-muted">Any applicable tax is shown before you pay.</p>
              </dl>
              <div className="mt-6 flex justify-end">
                <LinkButton to="/checkout">
                  Proceed to checkout <ArrowRight size={16} weight="bold" />
                </LinkButton>
              </div>
            </aside>
          </div>
        )}
      </Container>
    </section>
  )
}

export function CheckoutPage() {
  useMeta('Checkout')
  useNoIndex()
  const cart = useCart()

  if (!cart.items.length) return <Navigate to="/cart" replace />

  return (
    <section className="pb-24 pt-44 sm:pt-48">
      <Container>
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Checkout</h1>
        <div className="mt-10 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="rounded-2xl border border-line bg-surface p-6 lg:order-2 lg:sticky lg:top-28">
            <h2 className="text-xl font-semibold">Order summary</h2>
            <ul className="mt-4 divide-y divide-line border-y border-line">
              {cart.items.map((item) => (
                <li key={item.key} className="flex justify-between gap-4 py-4">
                  <span className="font-medium">{item.name} <span className="text-sm text-muted">· 1 seat</span></span>
                  <span className="shrink-0 font-semibold tabular-nums">{money(item.lineTotal)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-5 space-y-2 text-[15px]">
              <div className="flex justify-between"><dt className="text-ink-2">Subtotal</dt><dd className="tabular-nums">{money(cart.subtotal)}</dd></div>
              {cart.discount > 0 && <div className="flex justify-between"><dt className="text-ink-2">Discount</dt><dd className="tabular-nums">-{money(cart.discount)}</dd></div>}
              <div className="flex justify-between border-t border-line pt-3 text-lg font-semibold"><dt>Total (CAD)</dt><dd className="tabular-nums">{money(cart.total)}</dd></div>
              <p className="text-sm text-muted">Any applicable tax is shown before you pay.</p>
            </dl>
            <Link to="/cart" className="mt-5 inline-flex min-h-11 items-center font-medium text-accent-text hover:underline">
              Back to cart
            </Link>
          </div>
          <div className="lg:order-1">
            <CheckoutForm total={cart.total} />
          </div>
        </div>
      </Container>
    </section>
  )
}

const FIELDS = ['email', 'first', 'last', 'phone', 'address', 'city', 'state', 'postcode'] as const
type Field = (typeof FIELDS)[number]

function CheckoutForm({ total }: { total: number }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [agree, setAgree] = useState(false)
  const { errors, setErrors, onType, onLeave } = useFieldErrors<Field>()
  const [country, setCountry] = useState('CA')
  const [dialIso, setDialIso] = useState('CA')
  const [phone, setPhone] = useState('')
  const fieldErr = (k: Field) => errors[k] && <p id={`co-${k}-error`} role="alert" className="mt-1.5 text-sm text-[#b42318] dark:text-[#ff8f86]">{errors[k]}</p>
  const aria = (k: Field) => ({ 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `co-${k}-error` : undefined })

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const d = new FormData(form)
    const v = (k: string) => String(d.get(k) ?? '').trim()
    const b = { firstName: v('first_name'), lastName: v('last_name'), email: v('email'), phone: fullPhone(phone, dialIso), country, address1: v('address_1'), address2: v('address_2'), city: v('city'), state: v('state'), postcode: v('postcode') }
    const next: Partial<Record<Field, string>> = {
      email: emailError(b.email) || undefined,
      first: b.firstName ? undefined : 'Enter your first name.',
      last: b.lastName ? undefined : 'Enter your last name.',
      phone: phoneError(phone, dialIso) || undefined,
      address: b.address1 ? undefined : 'Enter your street address.',
      city: b.city ? undefined : 'Enter your city or town.',
      state: b.state ? undefined : 'Enter your province or state.',
      postcode: b.postcode ? undefined : 'Enter your postal or ZIP code.',
    }
    setErrors(next)
    const bad = FIELDS.find((k) => next[k])
    if (bad) {
      form.querySelector<HTMLElement>(`#co-${bad}`)?.focus()
      return setError('')
    }
    if (!agree) return setError('Please accept the terms and the refund policy to continue.')
    setBusy(true)
    setError('')
    try {
      await checkout(b)
    } catch (err) {
      setError(errText(err))
      setBusy(false)
    }
  }

  return (
    <form noValidate onSubmit={onSubmit} className="rounded-2xl border border-line bg-surface p-6 shadow-[0_24px_50px_-36px_rgba(12,35,64,0.5)]">
      <h2 className="text-xl font-semibold">Checkout</h2>
      <p className="mt-1 text-sm text-ink-2">Use the email you want your course access sent to. <Link to="/how-to-enrol" className="text-accent-text underline underline-offset-4">How it works</Link></p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="co-email" className={label}>Email</label>
          <input id="co-email" name="email" type="email" autoComplete="email" className={field} {...aria('email')} onChange={(e) => onType('email', e.target.value, () => emailError(e.target.value))} onBlur={(e) => onLeave('email', e.target.value, () => emailError(e.target.value))} />
          {fieldErr('email')}
        </div>
        <div>
          <label htmlFor="co-first" className={label}>First name</label>
          <input id="co-first" name="first_name" autoComplete="given-name" className={field} {...aria('first')} onChange={(e) => onType('first', e.target.value, () => '')} />
          {fieldErr('first')}
        </div>
        <div>
          <label htmlFor="co-last" className={label}>Last name</label>
          <input id="co-last" name="last_name" autoComplete="family-name" className={field} {...aria('last')} onChange={(e) => onType('last', e.target.value, () => '')} />
          {fieldErr('last')}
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
        <div className="sm:col-span-2">
          <label htmlFor="co-address" className={label}>Street address</label>
          <input id="co-address" name="address_1" autoComplete="address-line1" className={field} {...aria('address')} onChange={(e) => onType('address', e.target.value, () => '')} />
          {fieldErr('address')}
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="co-address-2" className={label}>Apartment, suite, etc. <span className="font-normal text-muted">(optional)</span></label>
          <input id="co-address-2" name="address_2" autoComplete="address-line2" className={field} />
        </div>
        <div>
          <label htmlFor="co-city" className={label}>City / Town</label>
          <input id="co-city" name="city" autoComplete="address-level2" className={field} {...aria('city')} onChange={(e) => onType('city', e.target.value, () => '')} />
          {fieldErr('city')}
        </div>
        <div>
          <label htmlFor="co-state" className={label}>State / Province</label>
          <input id="co-state" name="state" autoComplete="address-level1" className={field} {...aria('state')} onChange={(e) => onType('state', e.target.value, () => '')} />
          {fieldErr('state')}
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="co-postcode" className={label}>Postal / ZIP code</label>
          <input id="co-postcode" name="postcode" autoComplete="postal-code" className={field} {...aria('postcode')} onChange={(e) => onType('postcode', e.target.value, () => '')} />
          {fieldErr('postcode')}
        </div>
      </div>

      <fieldset className="mt-6">
        <legend className={label}>Payment method</legend>
        <div className="mt-2 flex items-start gap-3 rounded-xl border border-accent bg-accent-soft/50 p-4">
          <CreditCard size={20} className="mt-0.5 shrink-0 text-accent-text" />
          <span>
            <span className="block font-semibold">Card (Stripe)</span>
            <span className="block text-sm text-ink-2">Visa, Mastercard, Amex, Apple Pay and Google Pay</span>
          </span>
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
        <CreditCard size={15} /> You pay on the secure Stripe page.
      </p>
    </form>
  )
}

function Result({ status, order }: { status: 'success' | 'failed' | 'pending'; order: LastOrder | null }) {
  const ok = status === 'success'
  const pending = status === 'pending'
  return (
    <section className="pb-24 pt-44 sm:pt-48">
      <Container>
        <div className="max-w-xl rounded-2xl border border-line bg-surface p-8">
          {ok ? <CheckCircle size={40} weight="fill" className="text-accent" /> : <WarningCircle size={40} weight="fill" className="text-[#b42318]" />}
          <h1 className="mt-4 text-3xl font-semibold tracking-tight">
            {ok ? 'You are enrolled' : pending ? 'Payment confirmation is pending' : 'Payment canceled'}
          </h1>
          <p className="mt-3 text-lg leading-relaxed text-ink-2">
            {ok
              ? `Thank you. Your course access details are on their way to ${order?.email ?? 'your email'}. Sign in to your student dashboard in your browser to start learning.`
              : pending
                ? 'We could not confirm the payment status. Please do not pay again; contact support before retrying.'
                : 'Your payment was canceled. Your cart is saved, so you can retry when you are ready.'}
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            {ok ? (
              <a href={STUDENT_LOGIN} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-accent px-5 font-semibold text-on-accent hover:bg-accent-hover">
                Go to your dashboard <ArrowRight size={16} weight="bold" />
              </a>
            ) : !pending ? (
              <LinkButton to="/cart">Back to cart</LinkButton>
            ) : null}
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
  const sessionId = params.get('session_id')
  const [state, setState] = useState<{ status: 'loading' | 'success' | 'pending'; order: LastOrder | null }>({
    status: 'loading',
    order: null,
  })
  useEffect(() => {
    let active = true
    const confirmation = sessionId
      ? completeStripe(sessionId)
      : Promise.reject(new CartError('Missing Stripe session ID.'))
    confirmation.then((order) => {
      if (!active) return
      if (order) track('purchase', { transaction_id: order.orderId, currency: 'CAD', payment_type: order.method })
      setState({ status: 'success', order })
    }).catch(() => {
      if (active) setState({ status: 'pending', order: lastOrder() })
    })
    return () => {
      active = false
    }
  }, [sessionId])
  if (state.status === 'loading')
    return (
      <section className="flex min-h-[70dvh] items-center justify-center pt-40" aria-busy="true">
        <CircleNotch size={32} className="animate-spin text-accent" />
        <span className="sr-only">Confirming your payment</span>
      </section>
    )
  return <Result status={state.status} order={state.order} />
}

export function CheckoutFailed() {
  useMeta('Payment not completed')
  useNoIndex()
  return <Result status="failed" order={null} />
}
