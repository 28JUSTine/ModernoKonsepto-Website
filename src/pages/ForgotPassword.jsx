import { useState } from 'react'
import { Link } from 'react-router'
import Field from '../components/forms/Field'
import PageHeader from '../components/PageHeader'
import { apiPost } from '../lib/api'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [sent, setSent] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function sendCode(event) {
    event.preventDefault()
    setError('')
    setMessage('')
    if (!email.includes('@')) {
      setError('Please enter a valid email address.')
      return
    }
    setSubmitting(true)
    try {
      const result = await apiPost('/api/auth/forgot-password', { email: email.trim() })
      setSent(true)
      setMessage(result.message)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  async function resetPassword(event) {
    event.preventDefault()
    setError('')
    setMessage('')
    if (!/^\d{4}$/.test(code)) {
      setError('Enter the 4-digit code from the email.')
      return
    }
    if (password.length < 8) {
      setError('Please enter at least 8 characters.')
      return
    }
    if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }
    setSubmitting(true)
    try {
      const result = await apiPost('/api/auth/reset-password', {
        email: email.trim(),
        code,
        password,
      })
      setMessage(result.message)
      setPassword('')
      setConfirm('')
      setCode('')
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <PageHeader title="Forgot password" description="A new 4-digit code is emailed each time you ask for one." crumbs={[{ label: 'Log in', to: '/login' }, { label: 'Forgot password' }]} />
      <section className="container-page py-10 sm:py-14">
        {!sent && (
          <form onSubmit={sendCode} className="mx-auto grid max-w-md gap-5" noValidate>
            <Field label="Email" name="email" required>
              <input id="email" type="email" className="input" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required />
            </Field>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Sending…' : 'Send code'}
            </button>
          </form>
        )}

        {sent && (
          <form onSubmit={resetPassword} className="mx-auto grid max-w-md gap-5" noValidate>
            <p className="text-sm text-neutral-700">{message}</p>
            <Field label="Email" name="reset-email" required>
              <input id="reset-email" type="email" className="input" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required />
            </Field>
            <Field label="4-digit code" name="code" required>
              <input id="code" className="input" inputMode="numeric" maxLength={4} value={code} onChange={(event) => setCode(event.target.value)} required />
            </Field>
            <Field label="New password" name="password" required>
              <input id="password" type="password" className="input" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" required />
            </Field>
            <Field label="Confirm password" name="confirm" required>
              <input id="confirm" type="password" className="input" value={confirm} onChange={(event) => setConfirm(event.target.value)} autoComplete="new-password" required />
            </Field>
            {error && <p className="text-sm text-red-600">{error}</p>}
            {message && !error && <p className="text-sm">{message}</p>}
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving…' : 'Reset password'}
            </button>
            <button type="button" className="text-left text-sm underline" onClick={sendCode} disabled={submitting}>
              Send another code
            </button>
          </form>
        )}

        <p className="mx-auto mt-6 max-w-md text-sm">
          <Link to="/login" className="font-medium underline decoration-brand-500 decoration-2 underline-offset-4">Back to log in</Link>
        </p>
      </section>
    </>
  )
}
