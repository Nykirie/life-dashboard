export interface FieldError {
  field: string
  message: string
}

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly fieldErrors: FieldError[]

  constructor(status: number, code: string, fieldErrors: FieldError[] = []) {
    super(code)
    this.status = status
    this.code = code
    this.fieldErrors = fieldErrors
  }
}

let onUnauthorized: () => void = () => {}

export function setUnauthorizedHandler(handler: () => void) {
  onUnauthorized = handler
}

function readCookie(name: string): string | undefined {
  return document.cookie
    .split('; ')
    .find((c) => c.startsWith(`${name}=`))
    ?.split('=')[1]
}

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers)
  if (init.body && !headers.has('Content-Type') && !(init.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json')
  }
  const method = (init.method ?? 'GET').toUpperCase()
  if (method !== 'GET') {
    const token = readCookie('XSRF-TOKEN')
    if (token) headers.set('X-XSRF-TOKEN', decodeURIComponent(token))
  }

  const response = await fetch(`/api/v1${path}`, { ...init, headers, credentials: 'same-origin' })

  if (!response.ok) {
    const problem = await response.json().catch(() => ({}))
    if (response.status === 401 && problem.code === 'UNAUTHENTICATED') onUnauthorized()
    throw new ApiError(
      response.status,
      problem.code ?? 'error.unexpected',
      problem.fieldErrors ?? [],
    )
  }
  // Some answers have no body, also with 201 (created).
  const body = await response.text()
  return (body ? JSON.parse(body) : undefined) as T
}
