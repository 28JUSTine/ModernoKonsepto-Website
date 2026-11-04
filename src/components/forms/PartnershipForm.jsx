import { LoaderCircle } from 'lucide-react'
import { useFormSubmit } from '../../hooks/useFormSubmit'
import Field from './Field'
import FormStatus from './FormStatus'

const BUSINESS_TYPES = ['Hardware / Depot', 'Contractor / Builder', 'Interior Design Firm', 'Distributor', 'Other']

export default function PartnershipForm() {
  const { submit, submitting, status, fieldErrors } = useFormSubmit('/api/partnerships')

  function handleSubmit(e) {
    e.preventDefault()
    const form = e.currentTarget
    submit(Object.fromEntries(new FormData(form)), { onSuccess: () => form.reset() })
  }

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-5 sm:grid-cols-2" noValidate>
      <Field label="Contact person" name="name" required error={fieldErrors.name}>
        <input id="name" name="name" className="input" autoComplete="name" required />
      </Field>
      <Field label="Business name" name="business_name" required error={fieldErrors.business_name}>
        <input id="business_name" name="business_name" className="input" autoComplete="organization" required />
      </Field>
      <Field label="Email" name="email" required error={fieldErrors.email}>
        <input id="email" name="email" type="email" className="input" autoComplete="email" required />
      </Field>
      <Field label="Mobile number" name="phone" required error={fieldErrors.phone}>
        <input id="phone" name="phone" type="tel" className="input" autoComplete="tel" required />
      </Field>
      <Field label="City / Province" name="city" required error={fieldErrors.city}>
        <input id="city" name="city" className="input" required />
      </Field>
      <Field label="Business type" name="business_type" required error={fieldErrors.business_type}>
        <select id="business_type" name="business_type" className="input">
          {BUSINESS_TYPES.map((t) => <option key={t}>{t}</option>)}
        </select>
      </Field>
      <Field label="Tell us about your business" name="message" error={fieldErrors.message} className="sm:col-span-2">
        <textarea id="message" name="message" rows={4} className="input resize-y" />
      </Field>

      <div className="flex flex-col gap-4 sm:col-span-2">
        <FormStatus status={status} />
        <button type="submit" className="btn btn-primary self-start" disabled={submitting}>
          {submitting && <LoaderCircle className="size-4 animate-spin" />}
          {submitting ? 'Submitting…' : 'Apply as Dealer'}
        </button>
      </div>
    </form>
  )
}
