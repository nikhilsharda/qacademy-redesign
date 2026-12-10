import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { emailError, useFieldErrors } from '../lib/validate'
import { createPortal } from 'react-dom'
import { SignIn, UserPlus, X } from '@phosphor-icons/react'
import { login, registerAccount, type AuthUser } from '../lib/auth'

type AuthTab = 'login' | 'signup'
type AuthModalProps = {
  onClose: () => void
  onAuthenticated: (user: AuthUser) => void
  apiError?: string | null
}

const input = 'mt-1 min-h-11 w-full rounded-xl border border-line bg-surface px-3 text-ink'
const loginNotice = 'Sign in here to connect your LMS account. You will be sent to your student dashboard.'
const signupNotice = 'Create an LMS account with a password of at least 12 characters.'

export default function AuthModal({ onClose, onAuthenticated, apiError }: AuthModalProps) {
  const [tab, setTab] = useState<AuthTab>('login')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [notice, setNotice] = useState(apiError ?? loginNotice)
  const [noticeIsError, setNoticeIsError] = useState(Boolean(apiError))
  const [submitting, setSubmitting] = useState(false)
  // Sign-up errors show while the field is being filled in, not only on submit.
  const { errors, setErrors, onType, onLeave } = useFieldErrors<'name' | 'username' | 'email' | 'password'>()
  const usernameError = (v: string) => (v.trim().length >= 3 ? '' : 'Use at least 3 characters.')
  const passwordError = (v: string) => (v.length >= 12 ? '' : `Use at least 12 characters (${v.length} so far).`)
  const err = (k: keyof typeof errors) => errors[k] && <span role="alert" className="mt-1.5 block text-sm font-normal text-[#b42318] dark:text-[#ff8f86]">{errors[k]}</span>
  const closeButton = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLElement>(null)

  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeButton.current?.focus()
    return () => {
      document.body.style.overflow = overflow
      previous?.focus()
    }
  }, [])

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === 'Escape') {
      onClose()
      return
    }
    if (event.key !== 'Tab') return

    const focusable = panel.current?.querySelectorAll<HTMLElement>(
      'button:not(:disabled), a[href], input:not(:disabled)',
    )
    if (!focusable?.length) return
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (tab === 'signup') {
      const next = { name: displayName.trim() ? undefined : 'Enter your full name.', username: usernameError(username) || undefined, email: emailError(email) || undefined, password: passwordError(password) || undefined }
      setErrors(next)
      if (Object.values(next).some(Boolean)) return
    }
    setSubmitting(true)
    setNotice('')
    setNoticeIsError(false)

    try {
      if (tab === 'login') {
        const user = await login(username, password)
        setPassword('')
        onAuthenticated(user)
        onClose()
        return
      }

      const message = await registerAccount({ displayName, username, email, password })
      setPassword('')
      setTab('login')
      setNotice(message)
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'We could not complete the account request.')
      setNoticeIsError(true)
    } finally {
      setSubmitting(false)
    }
  }

  const fields =
    tab === 'login' ? (
      <>
        <label className="block text-sm font-medium">
          Email or username
          <input
            className={input}
            type="text"
            autoComplete="username"
            required
            value={username}
            onChange={(event) => setUsername(event.target.value)}
          />
        </label>
        <label className="mt-4 block text-sm font-medium">
          Password
          <input
            className={input}
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>
      </>
    ) : (
      <>
        <label className="block text-sm font-medium">
          Full name
          <input
            className={input}
            type="text"
            autoComplete="name"
            required
            maxLength={120}
            value={displayName}
            aria-invalid={!!errors.name}
            onChange={(event) => { setDisplayName(event.target.value); onType('name', event.target.value, () => '') }}
          />
          {err('name')}
        </label>
        <label className="mt-4 block text-sm font-medium">
          Username
          <input
            className={input}
            type="text"
            autoComplete="username"
            required
            minLength={3}
            value={username}
            aria-invalid={!!errors.username}
            onChange={(event) => { setUsername(event.target.value); onType('username', event.target.value, () => usernameError(event.target.value)) }}
            onBlur={(event) => onLeave('username', event.target.value, () => usernameError(event.target.value))}
          />
          {err('username')}
        </label>
        <label className="mt-4 block text-sm font-medium">
          Email
          <input
            className={input}
            type="email"
            autoComplete="email"
            required
            value={email}
            aria-invalid={!!errors.email}
            onChange={(event) => { setEmail(event.target.value); onType('email', event.target.value, () => emailError(event.target.value)) }}
            onBlur={(event) => onLeave('email', event.target.value, () => emailError(event.target.value))}
          />
          {err('email')}
        </label>
        <label className="mt-4 block text-sm font-medium">
          Password (at least 12 characters)
          <input
            className={input}
            type="password"
            autoComplete="new-password"
            required
            minLength={12}
            value={password}
            aria-invalid={!!errors.password}
            onChange={(event) => { setPassword(event.target.value); onType('password', event.target.value, () => passwordError(event.target.value)) }}
            onBlur={(event) => onLeave('password', event.target.value, () => passwordError(event.target.value))}
          />
          {err('password')}
        </label>
      </>
    )

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#081a31]/60 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-title"
        aria-describedby="auth-note"
        onKeyDown={onKeyDown}
        className="max-h-[min(90dvh,48rem)] w-full max-w-md overflow-y-auto rounded-3xl border border-line bg-surface p-6 shadow-2xl sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-accent-text">Student account</p>
            <h2 id="auth-title" className="mt-1 text-2xl font-semibold tracking-tight">
              {tab === 'login' ? 'Welcome back' : 'Create your account'}
            </h2>
          </div>
          <button
            ref={closeButton}
            type="button"
            onClick={onClose}
            aria-label="Close login dialog"
            className="flex size-10 shrink-0 items-center justify-center rounded-full text-ink-2 hover:bg-surface-2 hover:text-ink"
          >
            <X size={20} />
          </button>
        </div>

        <div role="tablist" aria-label="Account access" className="mt-6 grid grid-cols-2 rounded-full bg-surface-2 p-1">
          <button
            id="auth-login-tab"
            type="button"
            role="tab"
            aria-selected={tab === 'login'}
            aria-controls="auth-panel"
            onClick={() => {
              setTab('login')
              setNotice(apiError ?? loginNotice)
              setNoticeIsError(Boolean(apiError))
            }}
            className={`flex min-h-10 items-center justify-center gap-2 rounded-full text-sm font-semibold ${tab === 'login' ? 'bg-surface text-ink shadow-sm' : 'text-ink-2'}`}
          >
            <SignIn size={17} /> Log in
          </button>
          <button
            id="auth-signup-tab"
            type="button"
            role="tab"
            aria-selected={tab === 'signup'}
            aria-controls="auth-panel"
            onClick={() => {
              setTab('signup')
              setNotice(apiError ?? signupNotice)
              setNoticeIsError(Boolean(apiError))
            }}
            className={`flex min-h-10 items-center justify-center gap-2 rounded-full text-sm font-semibold ${tab === 'signup' ? 'bg-surface text-ink shadow-sm' : 'text-ink-2'}`}
          >
            <UserPlus size={17} /> Sign up
          </button>
        </div>

        <div id="auth-panel" role="tabpanel" aria-labelledby={tab === 'login' ? 'auth-login-tab' : 'auth-signup-tab'} className="mt-6">
          <form noValidate onSubmit={onSubmit}>
            {fields}
            <p id="auth-note" role={noticeIsError ? 'alert' : 'status'} className="mt-5 rounded-xl bg-accent-soft px-4 py-3 text-sm leading-relaxed text-ink-2">
              {notice}
            </p>
            <button
              type="submit"
              disabled={submitting}
              className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-accent px-5 text-[15px] font-semibold text-on-accent hover:bg-accent-hover disabled:cursor-wait disabled:opacity-70"
            >
              {submitting ? 'Please wait...' : tab === 'login' ? 'Log in' : 'Create account'}
            </button>
          </form>
        </div>
      </section>
    </div>,
    document.body,
  )
}
