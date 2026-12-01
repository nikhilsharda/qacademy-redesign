import { useSyncExternalStore } from 'react'
import { LMS_HOST } from './lms'
import { track } from './analytics'
import type { Course } from './catalog'

// Cart and checkout on the Q Academy LMS (WooCommerce Store API behind lmscourses/v2). See docs/lms-api.md
// sections 6 and 7. The LMS keeps the cart in a Woo session; it hands back the session cookies on every
// call and we send them back on the next one. No login is needed to build a cart. Payment runs on the
// LMS: Stripe Checkout (/checkout) or a Razorpay payment link (/checkout-razorpay). Students then sign
// in to their dashboard on the LMS in the browser.

export type CartItem = { productId: string; key: string; name: string; slug?: string; lineTotal: number }
export type CartState = {
  items: CartItem[]
  coupons: { code: string; discount: number }[]
  subtotal: number
  discount: number
  total: number
  cookies: unknown[]
}
export type PayMethod = 'stripe' | 'razorpay'
export type LastOrder = { orderId: string; method: PayMethod; email: string; at: number }

const KEY = 'qa-cart'
const ORDER_KEY = 'qa-last-order'
const EMPTY: CartState = { items: [], coupons: [], subtotal: 0, discount: 0, total: 0, cookies: [] }
const api = (path: string) => `${LMS_HOST}/wp-json/lmscourses/v2/${path}`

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
export function setSlugLookup(fn: typeof slugFor) {
  slugFor = fn
}

type WooCart = {
  items?: { id: number; key: string; name: string; totals?: { line_total?: string } }[]
  coupons?: { code: string; totals?: { total_discount?: string } }[]
  totals?: { total_items?: string; total_price?: string; total_discount?: string }
}
type Envelope = { response?: { code?: number; message?: string }; body?: WooCart & { message?: string; code?: string }; cookies?: unknown[] }

const cents = (v?: string) => (v ? Number(v) / 100 : 0)

function fromWoo(body: WooCart | undefined, cookies: unknown[]): CartState {
  const items = (body?.items ?? []).map((i) => ({
    productId: String(i.id),
    key: i.key,
    name: decode(i.name),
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
    return (await res.json()) as Envelope
  } catch {
    throw new CartError('The payment server sent an unexpected reply. Please try again in a moment.')
  }
}

const ok = (e: Envelope) => e.response?.code === 200 || e.response?.code === 201
const cookieField = () => JSON.stringify(state.cookies ?? [])
const plain = (s?: string) => (s ? s.replace(/<[^>]+>/g, '').replace(/&[a-z#0-9]+;/gi, ' ').trim() : '')

export function inCart(productId: string | null) {
  return !!productId && state.items.some((i) => i.productId === productId)
}

export async function addToCart(c: Course) {
  if (!c.productId) throw new CartError('This course is not available to buy online yet. Send us an enquiry instead.')
  if (inCart(c.productId)) return
  const e = await post('cart-add-item', { id: c.productId, quantity: '1', user_id: '', cookies: cookieField() })
  if (!ok(e)) {
    // 400 usually means it is already in this Woo session's cart.
    if (e.body?.items) set(fromWoo(e.body, e.cookies ?? state.cookies))
    else throw new CartError(plain(e.body?.message) || 'We could not add this course to your cart. Please try again.')
  } else set(fromWoo(e.body, e.cookies ?? []))
  track('add_to_cart', { currency: 'CAD', value: c.price ?? 0, items: [{ item_id: c.slug, item_name: c.name, price: c.price ?? 0 }] })
}

export async function removeFromCart(key: string) {
  const e = await post('cart-remove-item', { key, cookies: cookieField() })
  if (e.response?.code === 409) return set(EMPTY)
  if (!ok(e)) throw new CartError(plain(e.body?.message) || 'We could not update your cart. Please try again.')
  set(fromWoo(e.body, e.cookies ?? state.cookies))
}

export async function applyCoupon(code: string) {
  const e = await post('cart-add-coupon', { code: code.trim(), cookies: cookieField() })
  if (!ok(e)) throw new CartError(plain(e.body?.message) || 'That code is not valid.')
  set(fromWoo(e.body, e.cookies ?? state.cookies))
}

export async function removeCoupon(code: string) {
  const e = await post('cart-remove-coupon', { code, cookies: cookieField() })
  if (!ok(e)) throw new CartError(plain(e.body?.message) || 'We could not remove that code.')
  set(fromWoo(e.body, e.cookies ?? state.cookies))
}

export function clearCart() {
  set(EMPTY)
}

export type Buyer = { name: string; email: string; phone: string; country: string }

/** Creates the order on the LMS and sends the buyer to Stripe or Razorpay. */
export async function checkout(b: Buyer, method: PayMethod) {
  if (!state.items.length) throw new CartError('Your cart is empty.')
  const [first, ...rest] = b.name.trim().split(/\s+/)
  const last = rest.join(' ') || ' '
  const billing = { first_name: first, last_name: last, company: ' ', address_1: ' ', address_2: '', city: ' ', state: ' ', postcode: ' ', country: b.country, phone: b.phone, email: b.email }
  const customer = { id: 0, email: b.email, first_name: first, last_name: last, billing }
  track('begin_checkout', { currency: 'CAD', value: state.total, payment_type: method })
  const res = (await post(method === 'stripe' ? 'checkout' : 'checkout-razorpay', {
    billing_address: JSON.stringify(billing),
    customer_id: '0',
    customer: JSON.stringify(customer),
    customer_note: '',
    // Same payment fields qacademy.ca sends today; the LMS picks Stripe or Razorpay from the endpoint.
    payment_method: 'razorpay',
    payment_data: JSON.stringify([
      { key: 'razorpay_source', value: '' },
      { key: 'billing_email', value: b.email },
      { key: 'billing_first_name', value: first },
      { key: 'billing_last_name', value: last },
      { key: 'paymentMethod', value: 'razorpay' },
      { key: 'paymentRequestType', value: 'card' },
      { key: 'wc-stripe-new-payment-method', value: true },
    ]),
    cartItems: JSON.stringify(state.items.map((i) => ({ id: Number(i.productId), keyID: i.key, name: i.name, price: String(Math.round(i.lineTotal * 100)) }))),
    create_account: 'false',
    cookies: cookieField(),
    domain: window.location.hostname,
  })) as Envelope & { body?: { order_id?: number | string }; session?: { url?: string }; paymentResponse?: { short_url?: string } }

  const orderId = res.body?.order_id
  const url = method === 'stripe' ? res.session?.url : res.paymentResponse?.short_url
  if (!orderId || !url || !/^https:\/\//.test(url)) {
    throw new CartError(plain(res.body?.message) || 'We could not start the payment. Please try again, or contact us and we will enrol you directly.')
  }
  write(ORDER_KEY, { orderId: String(orderId), method, email: b.email, at: Date.now() } satisfies LastOrder)
  window.location.assign(url)
}

export function lastOrder(): LastOrder | null {
  return read<LastOrder | null>(ORDER_KEY, null)
}

/** After Stripe returns: confirm the session with the LMS so it marks the order paid and enrols the student. */
export async function completeStripe(sessionId: string) {
  const order = lastOrder()
  if (order) {
    const s = (await post('get-checkout-session', { sessionID: sessionId })) as Envelope & { body?: unknown }
    await post('payment', { order_id: order.orderId, payment_token: sessionId, data: JSON.stringify(s.body ?? {}) })
  }
  write(ORDER_KEY, null)
  clearCart()
  return order
}

export function finishOrder() {
  const order = lastOrder()
  write(ORDER_KEY, null)
  clearCart()
  return order
}
