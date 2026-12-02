import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import Field from '../../components/forms/Field'
import { ErrorMessage, Loading } from '../../components/Status'
import { useApi } from '../../hooks/useApi'
import { apiGet, apiPost, apiPut } from '../../lib/api'

const EMPTY = {
  name: '',
  email: '',
  phone: '',
  location: '',
  birth_date: '',
  role: 'buyer',
  password: '',
}

export default function AccountForm() {
  const { id } = useParams()
  const isNew = !id
  const navigate = useNavigate()
  const [form, setForm] = useState(EMPTY)
  const [loading, setLoading] = useState(!isNew)
  const [loadError, setLoadError] = useState(null)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const roles = useApi('/api/admin/roles')
  const choices = roles.data?.roles ?? []

  useEffect(() => {
    if (isNew) return
    apiGet(`/api/admin/accounts/${id}`)
      .then((account) => {
        setForm({
          name: account.name,
          email: account.email,
          phone: account.phone,
          location: account.location || '',
          birth_date: account.birth_date,
          role: account.role === 'admin' ? 'super_admin' : account.role,
          password: '',
        })
      })
      .catch(setLoadError)
      .finally(() => setLoading(false))
  }, [id, isNew])

  function update(name, value) {
    setForm((current) => ({ ...current, [name]: value }))
  }

  function validate() {
    const next = {}
    if (form.name.trim().length < 2) next.name = 'Please enter at least 2 characters.'
    if (!form.email.trim()) next.email = 'Please enter a valid email address.'
    if (form.phone.trim().length < 7) next.phone = 'Please enter at least 7 characters.'
    if (form.location.trim().length < 2) next.location = 'Please enter the location.'
    if (!form.birth_date) next.birth_date = 'This field is required.'
    if (!choices.some((role) => role.slug === form.role)) {
      next.role = 'Choose a role from the list.'
    }
    if (isNew && form.password.length < 8) next.password = 'Please enter at least 8 characters.'
    if (!isNew && form.password && form.password.length < 8) next.password = 'Please enter at least 8 characters.'
    return next
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validate()
    setErrors(nextErrors)
    setFormError('')
    if (Object.keys(nextErrors).length) return

    const body = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      location: form.location.trim(),
      birth_date: form.birth_date,
      role: form.role,
      password: form.password || null,
    }
    setSubmitting(true)
    try {
      const saved = isNew
        ? await apiPost('/api/admin/accounts', body)
        : await apiPut(`/api/admin/accounts/${id}`, body)
      if (saved.signed_out) {
        navigate('/login')
        return
      }
      navigate('/admin/accounts')
    } catch (err) {
      setErrors(err.fieldErrors ?? {})
      setFormError(err.message || 'Please check the highlighted fields.')
    } finally {
      setSubmitting(false)
    }
  }

  if ((loading && !isNew) || (roles.loading && !roles.data)) return <Loading />
  if (loadError) return <ErrorMessage error={loadError} />
  if (roles.error) return <ErrorMessage error={roles.error} />

  return (
    <form onSubmit={handleSubmit} className="grid max-w-xl gap-5" noValidate>
      <Field label="Name" name="name" required error={errors.name}>
        <input id="name" className="input" value={form.name} onChange={(event) => update('name', event.target.value)} />
      </Field>
      <Field label="Email" name="email" required error={errors.email}>
        <input id="email" type="email" className="input" value={form.email} onChange={(event) => update('email', event.target.value)} />
      </Field>
      <Field label="Phone" name="phone" required error={errors.phone}>
        <input id="phone" className="input" value={form.phone} onChange={(event) => update('phone', event.target.value)} />
      </Field>
      <Field label="Location" name="location" required error={errors.location}>
        <input id="location" className="input" value={form.location} onChange={(event) => update('location', event.target.value)} />
      </Field>
      <Field label="Birth date" name="birth_date" required error={errors.birth_date}>
        <input id="birth_date" type="date" className="input" value={form.birth_date} onChange={(event) => update('birth_date', event.target.value)} />
      </Field>
      <Field label="Role" name="role" required error={errors.role}>
        <select id="role" className="input" value={form.role} onChange={(event) => update('role', event.target.value)}>
          {choices.map((role) => (
            <option key={role.slug} value={role.slug}>{role.name}</option>
          ))}
        </select>
      </Field>
      <Field label={isNew ? 'Password' : 'New password'} name="password" required={isNew} error={errors.password}>
        <input id="password" type="password" className="input" value={form.password} onChange={(event) => update('password', event.target.value)} autoComplete="new-password" />
      </Field>
      {!isNew && <p className="text-sm text-neutral-600">Leave the password blank to keep the current one. A new password signs that person out.</p>}
      {formError && <p className="text-sm text-red-600">{formError}</p>}
      <button type="submit" className="btn btn-primary w-fit" disabled={submitting}>
        {submitting ? 'Saving…' : 'Save account'}
      </button>
    </form>
  )
}
