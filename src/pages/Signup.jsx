import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import Field from '../components/forms/Field'
import PageHeader from '../components/PageHeader'
import { useAuth } from '../context/AuthContext'

export default function Signup() {
  const { signup } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const body = {
      name: String(data.get('name') || '').trim(),
      email: String(data.get('email') || '').trim(),
      phone: String(data.get('phone') || '').trim(),
      birth_date: String(data.get('birth_date') || ''),
      location: String(data.get('location') || '').trim(),
      password: String(data.get('password') || ''),
    }
    const confirm = String(data.get('confirm') || '')
    const nextErrors = {}
    if (body.name.length < 2) nextErrors.name = 'Please enter at least 2 characters.'
    if (!body.email.includes('@')) nextErrors.email = 'Please enter a valid email address.'
    if (body.phone.length < 7) nextErrors.phone = 'Please enter a mobile number.'
    if (body.location.length < 2) nextErrors.location = 'Please enter your location.'
    if (!body.birth_date) nextErrors.birth_date = 'This field is required.'
    else if (body.birth_date > new Date().toISOString().slice(0, 10)) nextErrors.birth_date = "Birth date can't be in the future."
    if (body.password.length < 8) nextErrors.password = 'Please enter at least 8 characters.'
    if (confirm !== body.password) nextErrors.confirm = 'Passwords do not match.'
    setErrors(nextErrors)
    setFormError('')
    if (Object.keys(nextErrors).length) return

    setSubmitting(true)
    try {
      await signup(body)
      navigate(location.state?.from || '/')
    } catch (err) {
      setErrors(err.fieldErrors ?? {})
      setFormError(err.message || 'Please check the highlighted fields.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <PageHeader
        title="Create an account"
        description="Name, mobile number, email, birth date, and location are required before buying, so orders are tied to a real person."
        crumbs={[{ label: 'Sign up' }]}
      />
      <section className="container-page py-10 sm:py-14">
        <form onSubmit={handleSubmit} className="mx-auto grid max-w-md gap-5" noValidate>
          <Field label="Full name" name="name" required error={errors.name}>
            <input id="name" name="name" className="input" autoComplete="name" required />
          </Field>
          <Field label="Email" name="email" required error={errors.email}>
            <input id="email" name="email" type="email" className="input" autoComplete="email" required />
          </Field>
          <Field label="Mobile number" name="phone" required error={errors.phone}>
            <input id="phone" name="phone" type="tel" className="input" autoComplete="tel" placeholder="09XX XXX XXXX" required />
          </Field>
          <Field label="Location" name="location" required error={errors.location}>
            <input id="location" name="location" className="input" autoComplete="address-level2" placeholder="City or municipality" required />
          </Field>
          <Field label="Birth date" name="birth_date" required error={errors.birth_date}>
            <input id="birth_date" name="birth_date" type="date" className="input" required />
          </Field>
          <Field label="Password" name="password" required error={errors.password}>
            <input id="password" name="password" type="password" className="input" autoComplete="new-password" minLength={8} required />
          </Field>
          <Field label="Confirm password" name="confirm" required error={errors.confirm}>
            <input id="confirm" name="confirm" type="password" className="input" autoComplete="new-password" required />
          </Field>
          {formError && <p className="text-sm text-red-600">{formError}</p>}
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Creating account…' : 'Sign up'}
          </button>
          <p className="text-sm text-neutral-600">
            Already have an account? <Link to="/login" className="font-medium underline decoration-brand-500 decoration-2 underline-offset-4">Log in</Link>
          </p>
        </form>
      </section>
    </>
  )
}
