import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, ShoppingCart, CircleNotch } from '@phosphor-icons/react'
import { LinkButton } from './ui'
import type { Course } from '../lib/catalog'
import { addToCart, CartError, useCart } from '../lib/cart'

/** True when the course can be bought online through the LMS cart. */
const buyable = (c: Course) => !!c.productId && !!c.price && c.price > 0

/**
 * Primary enrolment action. Paid courses with an LMS product go into the LMS cart and on to checkout;
 * free courses and courses not yet on sale online go to an enquiry.
 */
export default function EnrolButton({ course, className = '', label }: { course: Course; className?: string; label?: string }) {
  const navigate = useNavigate()
  const { items } = useCart()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  if (!buyable(course)) {
    const text = 'Ask about enrolling'
    return (
      <LinkButton to={`/contact-us?course=${encodeURIComponent(course.name)}`} className={className} track="enrol_click">
        {text} <ArrowRight size={16} weight="bold" />
      </LinkButton>
    )
  }

  const added = items.some((i) => i.productId === course.productId)
  async function go() {
    if (added) return navigate('/cart')
    setBusy(true)
    setError('')
    try {
      await addToCart(course)
      navigate('/cart')
    } catch (e) {
      setError(e instanceof CartError ? e.message : 'We could not add this course. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className={`flex flex-col ${className}`}>
      <button
        type="button"
        onClick={go}
        disabled={busy}
        data-track="enrol_click"
        className="inline-flex min-h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-accent px-5 text-[15px] font-semibold text-on-accent transition-colors hover:bg-accent-hover active:scale-[0.98] disabled:opacity-70"
      >
        {busy ? <CircleNotch size={18} className="animate-spin" /> : <ShoppingCart size={18} weight="bold" />}
        {added ? 'View cart' : (label ?? 'Add to cart')}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-sm text-[#b42318] dark:text-[#ff8f86]">
          {error}
        </p>
      )}
    </div>
  )
}
