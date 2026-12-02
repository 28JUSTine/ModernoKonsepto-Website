const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')

export class ApiError extends Error {
  constructor(message, status, fieldErrors = {}) {
    super(message)
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

function friendlyMessage(err) {
  const field = err.loc?.[err.loc.length - 1]
  if (err.type === 'missing') return 'This field is required.'
  if (err.type === 'string_too_short') {
    return err.ctx?.min_length > 1 ? `Please enter at least ${err.ctx.min_length} characters.` : 'This field is required.'
  }
  if (err.type === 'string_too_long') return `Please keep this under ${err.ctx?.max_length} characters.`
  if (field === 'email') return 'Please enter a valid email address.'
  if (err.type === 'literal_error') return 'Please choose one of the available options.'
  return err.msg
}

async function parseError(res) {
  let body = null
  try {
    body = await res.json()
  } catch {
    // Non-JSON error bodies fall through to the generic message.
  }

  if (Array.isArray(body?.detail)) {
    const fieldErrors = {}
    for (const err of body.detail) {
      const field = err.loc?.[err.loc.length - 1]
      if (field && !fieldErrors[field]) fieldErrors[field] = friendlyMessage(err)
    }
    return new ApiError('Please check the highlighted fields.', res.status, fieldErrors)
  }

  const message = typeof body?.detail === 'string' ? body.detail : 'Something went wrong. Please try again.'
  return new ApiError(message, res.status)
}

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, { credentials: 'include', ...options })
  if (!res.ok) throw await parseError(res)
  if (res.status === 204) return null
  return res.json()
}

export function apiGet(path, { signal } = {}) {
  return request(path, { signal })
}

function jsonRequest(path, method, body) {
  return request(path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

export function apiPost(path, body) {
  const isForm = body instanceof FormData
  return request(path, {
    method: 'POST',
    headers: isForm ? undefined : { 'Content-Type': 'application/json' },
    body: isForm ? body : JSON.stringify(body),
  })
}

export function apiPut(path, body) {
  return jsonRequest(path, 'PUT', body)
}

export function apiPatch(path, body) {
  return jsonRequest(path, 'PATCH', body)
}

export function apiDelete(path) {
  return request(path, { method: 'DELETE' })
}

export function mediaUrl(path) {
  if (!path) return null
  return /^https?:\/\//.test(path) ? path : `${API_BASE}${path}`
}
