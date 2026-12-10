import { useSyncExternalStore } from 'react'
import { LMS_HOST } from './lms'
import { track } from './analytics'
import type { Course } from './catalog'

// Cart and checkout on the Q Academy LMS (WooCommerce Store API behind lmscourses/v2). See docs/lms-api.md
// sections 6 and 7. The LMS keeps the cart in a Woo session; it hands back the session cookies on every
// call and we send them back on the next one. No login is needed to build a cart. Payment runs on the
// Payment uses a Stripe-hosted checkout on the LMS. Students then sign in to their dashboard there.

export type CartItem = { productId: string; key: string; name: string; slug?: string; lineTotal: number }
export type CartState = {
  items: CartItem[]
  coupons: { code: string; discount: number }[]
  subtotal: number
  discount: number
  total: number
  cookies: unknown[]
}
export type LastOrder = { orderId: string; method: 'stripe'; email: string; at: number }

const KEY = 'qa-cart'
const ORDER_KEY = 'qa-last-order'
const EMPTY: CartState = { items: [], coupons: [], subtotal: 0, discount: 0, total: 0, cookies: [] }
const api = (path: string) => `${LMS_HOST}/wp-json/lmscourses/v2/${path}`
let checkoutInProgress = false

export class CartError extends Error {}

function read<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key)
    return v ? (JSON.parse(v) as T) : fallback
  } catch {
    return fallback
  }
}
function write(key: string, v: unknown) {
  try {
    if (v == null) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify(v))
  } catch {
    /* private mode: the cart lasts for this page view */
  }
}

let state: CartState = typeof window === 'undefined' ? EMPTY : read(KEY, EMPTY)
const listeners = new Set<() => void>()
const stripeConfirmations = new Map<string, Promise<LastOrder>>()
function set(next: CartState) {
  state = next
  write(KEY, next.items.length || next.cookies.length ? next : null)
  listeners.forEach((l) => l())
}
const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function useCart() {
  return useSyncExternalStore(subscribe, () => state, () => EMPTY)
}

/** Slugs come from our catalogue: the LMS only knows product IDs. */
let slugFor: (productId: string) => string | undefined = () => undefined
// The site's cleaned course name (e.g. "Power BI", not the LMS's "PowerBI"), when the catalogue knows it.
let nameFor: (productId: string) => string | undefined = () => undefined
export function setNameLookup(fn: typeof nameFor) {
  nameFor = fn
}
export function setSlugLookup(fn: typeof slugFor) {
  slugFor = fn
}

type WooCart = {
  items?: { id: number; key: string; name: string; totals?: { line_total?: string } }[]
  coupons?: { code: string; totals?: { total_discount?: string } }[]
  totals?: { total_items?: string; total_price?: string; total_discount?: string }
}
type Envelope = {
  httpStatus?: number
  response?: { code?: number; message?: string }
  body?: WooCart & {
    message?: string
    code?: string
    order_id?: number | string
    status?: string
  }
  cookies?: unknown[]
  session?: {
    id?: string
    url?: string
    currency?: string
    livemode?: boolean
    payment_status?: string
  }
}

const cents = (v?: string) => (v ? Number(v) / 100 : 0)

function fromWoo(body: WooCart | undefined, cookies: unknown[]): CartState {
  const items = (body?.items ?? []).map((i) => ({
    productId: String(i.id),
    key: i.key,
    name: nameFor(String(i.id)) ?? decode(i.name),
    slug: slugFor(String(i.id)),
    lineTotal: cents(i.totals?.line_total),
  }))
  return {
    items,
    coupons: (body?.coupons ?? []).map((c) => ({ code: c.code, discount: cents(c.totals?.total_discount) })),
    subtotal: cents(body?.totals?.total_items),
    discount: cents(body?.totals?.total_discount),
    total: cents(body?.totals?.total_price),
    cookies,
  }
}

function decode(s: string) {
  const t = document.createElement('textarea')
  t.innerHTML = s
  return t.value
}

async function post(path: string, fields: Record<string, string>): Promise<Envelope> {
  const f = new FormData()
  for (const [k, v] of Object.entries(fields)) f.append(k, v)
  let res: Response
  try {
    res = await fetch(api(path), { method: 'POST', body: f, signal: AbortSignal.timeout(30000) })
  } catch {
    throw new CartError('We could not reach the payment server. Check your connection and try again.')
  }
  try {
    const data = (await res.json()) as Envelope
    return { ...data, httpStatus: res.status }
  } catch {
    throw new CartError('The payment server sent an unexpected reply. Please try again in a moment.')
  }
}

const ok = (e: Envelope) =>
  (e.httpStatus ?? 500) >= 200 &&
  (e.httpStatus ?? 500) < 300 &&
  (e.response?.code === 200 || e.response?.code === 201)
const cookieField = () => JSON.stringify(state.cookies ?? [])
const plain = (s?: string) => (s ? s.replace(/<[^>]+>/g, '').replace(/&[a-z#0-9]+;/gi, ' ').trim() : '')
// Keep checkout in test mode until the live backend configuration is verified.
const requiresStripeTestMode = () => true

export function inCart(productId: string | null) {
  return !!productId && state.items.some((i) => i.productId === productId)
}

let queue: Promise<unknown> = Promise.resolve()
function enqueue<T>(fn: () => Promise<T>): Promise<T> {
  const next = queue.then(fn, fn)
  queue = next.catch(() => {})
  return next
}

export async function addToCart(c: Course) {
  return enqueue(async () => {
    if (!c.productId) throw new CartError('This course is not available to buy online yet. Send us an enquiry instead.')
    if (inCart(c.productId)) return
    const e = await post('cart-add-item', { id: c.productId, quantity: '1', user_id: '', cookies: cookieField() })
    if (!ok(e)) {
      // 400 usually means it is already in this Woo session's cart.
      if (e.body?.items) set(fromWoo(e.body, e.cookies ?? state.cookies))
      else throw new CartError(plain(e.body?.message) || 'We could not add this course to your cart. Please try again.')
    } else {
      set(fromWoo(e.body, e.cookies ?? state.cookies))
      track('add_to_cart', { currency: 'CAD', value: c.price ?? 0, items: [{ item_id: c.slug, item_name: c.name, price: c.price ?? 0 }] })
    }
  })
}

export async function removeFromCart(key: string) {
  return enqueue(async () => {
    const e = await post('cart-remove-item', { key, cookies: cookieField() })
    if (e.response?.code === 409) return set(EMPTY)
    if (!ok(e)) throw new CartError(plain(e.body?.message) || 'We could not update your cart. Please try again.')
    set(fromWoo(e.body, e.cookies ?? state.cookies))
  })
}

export async function applyCoupon(code: string) {
  return enqueue(async () => {
    const e = await post('cart-add-coupon', { code: code.trim(), cookies: cookieField() })
    if (!ok(e)) throw new CartError(plain(e.body?.message) || 'That code is not valid.')
    set(fromWoo(e.body, e.cookies ?? state.cookies))
  })
}

export async function removeCoupon(code: string) {
  return enqueue(async () => {
    const e = await post('cart-remove-coupon', { code, cookies: cookieField() })
    if (!ok(e)) throw new CartError(plain(e.body?.message) || 'We could not remove that code.')
    set(fromWoo(e.body, e.cookies ?? state.cookies))
  })
}

export function clearCart() {
  set(EMPTY)
}

export type Buyer = {
  firstName: string
  lastName: string
  email: string
  phone: string
  country: string
  address1: string
  address2: string
  city: string
  state: string
  postcode: string
}

/** Creates the LMS order and sends the buyer to Stripe-hosted checkout. */
export async function checkout(b: Buyer) {
  if (checkoutInProgress) throw new CartError('Checkout is already in progress.')
  if (!state.items.length) throw new CartError('Your cart is empty.')
  const first = b.firstName.trim()
  const last = b.lastName.trim()
  const email = b.email.trim()
  if (!first || !last) throw new CartError('Enter both your first and last name.')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new CartError('Enter a valid email address.')

  checkoutInProgress = true
  try {
    const billing = {
      first_name: first,
      last_name: last,
      company: '',
      address_1: b.address1.trim(),
      address_2: b.address2.trim(),
      city: b.city.trim(),
      state: b.state.trim(),
      postcode: b.postcode.trim(),
      country: b.country,
      phone: b.phone.trim(),
      email,
    }
    const customer = { id: 0, email, first_name: first, last_name: last, billing }

    track('begin_checkout', { currency: 'CAD', value: state.total, payment_type: 'stripe' })

    const paymentData = [
      { key: 'billing_email', value: email },
      { key: 'billing_first_name', value: first },
      { key: 'billing_last_name', value: last },
      { key: 'paymentMethod', value: 'stripe' },
      { key: 'paymentRequestType', value: 'card' },
      { key: 'wc-stripe-new-payment-method', value: true },
    ]

    const res = await post('checkout', {
      billing_address: JSON.stringify(billing),
      customer_id: '0',
      customer: JSON.stringify(customer),
      customer_note: '',
      payment_method: 'stripe',
      payment_data: JSON.stringify(paymentData),
      cartItems: JSON.stringify(
        state.items.map((i) => ({
          id: Number(i.productId),
          keyID: i.key,
          name: i.name,
          price: String(Math.round(i.lineTotal * 100)),
        })),
      ),
      create_account: 'false',
      cookies: cookieField(),
      domain: window.location.origin,
    })

    if (!ok(res)) {
      console.error('Checkout rejected', {
        httpStatus: res.httpStatus,
        responseCode: res.response?.code,
        errorCode: res.body?.code,
      })
      throw new CartError(plain(res.body?.message) || 'The payment server rejected the checkout.')
    }

    const orderId = res.body?.order_id
    const session = res.session
    if (!orderId) throw new CartError('WooCommerce did not return a valid order ID.')
    if (!session?.url) throw new CartError('Stripe did not return a checkout URL.')
    if (session.currency?.toLowerCase() !== 'cad') {
      throw new CartError('Payment currency verification failed. The transaction must be in CAD.')
    }
    if (requiresStripeTestMode() && session.livemode !== false) {
      throw new CartError('Checkout is restricted to Stripe test mode on local and staging sites.')
    }

    let paymentUrl: URL
    try {
      paymentUrl = new URL(session.url)
    } catch {
      throw new CartError('Invalid Stripe checkout URL.')
    }
    if (paymentUrl.protocol !== 'https:' || paymentUrl.hostname !== 'checkout.stripe.com') {
      throw new CartError('Untrusted payment gateway URL.')
    }

    write(ORDER_KEY, { orderId: String(orderId), method: 'stripe', email, at: Date.now() } satisfies LastOrder)
    window.location.assign(paymentUrl.href)
  } finally {
    checkoutInProgress = false
  }
}

export function lastOrder(): LastOrder | null {
  return read<LastOrder | null>(ORDER_KEY, null)
}

/** After Stripe returns: confirm the session with the LMS so it marks the order paid and enrols the student. */
export function completeStripe(sessionId: string): Promise<LastOrder> {
  const existing = stripeConfirmations.get(sessionId)
  if (existing) return existing

  const confirmation = confirmStripe(sessionId)
  stripeConfirmations.set(sessionId, confirmation)
  void confirmation.catch(() => {
    if (stripeConfirmations.get(sessionId) === confirmation) stripeConfirmations.delete(sessionId)
  })
  return confirmation
}

async function confirmStripe(sessionId: string) {
  const order = lastOrder()
  if (!order) throw new CartError('No pending order was found.')
  if (!sessionId || !sessionId.startsWith('cs_')) throw new CartError('Invalid Stripe session ID.')

  const sessionResponse = await post('get-checkout-session', { sessionID: sessionId })
  if (!ok(sessionResponse)) throw new CartError('Unable to verify the Stripe session.')

  const paymentResponse = await post('payment', {
    order_id: order.orderId,
    payment_token: sessionId,
    data: JSON.stringify(sessionResponse.body ?? {}),
  })

  if (
    !ok(paymentResponse) ||
    !['processing', 'completed'].includes(paymentResponse.body?.status ?? '')
  ) {
    throw new CartError('Payment confirmation is pending. Please contact support before paying again.')
  }

  write(ORDER_KEY, null)
  clearCart()
  return order
}
