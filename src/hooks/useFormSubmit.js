import { useState } from 'react'
import { apiPost } from '../lib/api'

export function useFormSubmit(path) {
  const [submitting, setSubmitting] = useState(false)
  const [status, setStatus] = useState(null)
  const [fieldErrors, setFieldErrors] = useState({})

  async function submit(body, { onSuccess } = {}) {
    setSubmitting(true)
    setStatus(null)
    setFieldErrors({})
    try {
      const res = await apiPost(path, body)
      setStatus({ type: 'success', message: res.message })
      onSuccess?.(res)
    } catch (err) {
      setFieldErrors(err.fieldErrors ?? {})
      setStatus({ type: 'error', message: err.message })
    } finally {
      setSubmitting(false)
    }
  }

  return { submit, submitting, status, fieldErrors }
}
