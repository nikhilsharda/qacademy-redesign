import { LMS_HOST } from './lms'

const AUTH_API = `${LMS_HOST}/wp-json/qacademy-auth/v1`

export type AuthUser = {
  id: number
  displayName: string
  username: string
}

export class AuthApiError extends Error {
  readonly status?: number

  constructor(message: string, status?: number) {
    super(message)
    this.name = 'AuthApiError'
    this.status = status
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function readUser(value: unknown): AuthUser {
  if (!isRecord(value) || !isRecord(value.user)) {
    throw new AuthApiError('The LMS returned an invalid account response.')
  }

  const { id, displayName, username } = value.user
  if (typeof id !== 'number' || typeof displayName !== 'string' || typeof username !== 'string') {
    throw new AuthApiError('The LMS returned an invalid account response.')
  }

  return { id, displayName, username }
}

async function request(path: string, init?: RequestInit): Promise<unknown> {
  let response: Response
  try {
    const headers = new Headers(init?.headers)
    if (init?.body && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json')
    }
    response = await fetch(`${AUTH_API}/${path}`, {
      ...init,
      credentials: 'include',
      headers,
    })
  } catch {
    throw new AuthApiError('Could not connect to the LMS account service.')
  }

  let body: unknown
  try {
    body = await response.json()
  } catch {
    throw new AuthApiError(
      response.status === 404
        ? 'The secure account API is not installed on the LMS yet.'
        : 'The LMS returned an unreadable account response.',
      response.status,
    )
  }

  if (!response.ok) {
    const message = response.status === 404
      ? 'The secure account API is not installed on the LMS yet.'
      : isRecord(body) && typeof body.message === 'string'
        ? body.message
        : 'The LMS could not complete the account request.'
    throw new AuthApiError(message, response.status)
  }

  return body
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  try {
    return readUser(await request('me'))
  } catch (error) {
    if (error instanceof AuthApiError && error.status === 401) return null
    throw error
  }
}

export async function login(username: string, password: string): Promise<AuthUser> {
  const body = await request('login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  })
  return readUser(body)
}

export async function registerAccount(input: {
  displayName: string
  username: string
  email: string
  password: string
}): Promise<string> {
  const body = await request('register', {
    method: 'POST',
    body: JSON.stringify(input),
  })
  if (!isRecord(body) || body.success !== true || typeof body.message !== 'string') {
    throw new AuthApiError('The LMS returned an invalid registration response.')
  }
  return body.message
}

export async function logout(): Promise<void> {
  await request('logout', {
    method: 'POST',
    body: JSON.stringify({}),
  })
}
