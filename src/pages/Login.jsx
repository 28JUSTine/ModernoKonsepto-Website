import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import Field from '../components/forms/Field'
import PageHeader from '../components/PageHeader'
import { useAuth } from '../context/AuthContext'
import { isStaff } from '../lib/roles'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const email = String(data.get('email') || '').trim()
    const password = String(data.get('password') || '')
    const nextErrors = {}
    if (!email.includes('@')) nextErrors.email = 'Please enter a valid email address.'
    if (!password) nextErrors.password = 'This field is required.'
    setErrors(nextErrors)
    setFormError('')
    if (Object.keys(nextErrors).length) return

    setSubmitting(true)
    try {
      const user = await login({ email, password })
      const requested = location.state?.from
      navigate(isStaff(user) ? requested || '/admin' : requested || '/')
    } catch (err) {
      setErrors(err.fieldErrors ?? {})
      setFormError(err.message || 'Email or password is incorrect.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <PageHeader title="Log in" description="Buyers and staff use the same page. Staff are taken to the admin area." crumbs={[{ label: 'Log in' }]} />
      <section className="container-page py-10 sm:py-14">
        <form onSubmit={handleSubmit} className="mx-auto grid max-w-md gap-5" noValidate>
          <Field label="Email" name="email" required error={errors.email}>
            <input id="email" name="email" type="email" className="input" autoComplete="email" required />
          </Field>
          <Field label="Password" name="password" required error={errors.password}>
            <input id="password" name="password" type="password" className="input" autoComplete="current-password" required />
          </Field>
          <p className="text-sm">
            <Link to="/forgot-password" className="font-medium underline decoration-brand-500 decoration-2 underline-offset-4">Forgot password</Link>
          </p>
          {formError && <p className="text-sm text-red-600">{formError}</p>}
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Logging in…' : 'Log in'}
          </button>
          <p className="text-sm text-neutral-600">
            No account yet? <Link to="/signup" state={location.state} className="font-medium underline decoration-brand-500 decoration-2 underline-offset-4">Sign up</Link>
          </p>
        </form>
      </section>
    </>
  )
}
