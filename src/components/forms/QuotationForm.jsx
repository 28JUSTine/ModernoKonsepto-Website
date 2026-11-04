import { LoaderCircle, Paperclip } from 'lucide-react'
import { useState } from 'react'
import { useFormSubmit } from '../../hooks/useFormSubmit'
import Field from './Field'
import FormStatus from './FormStatus'

const PROJECT_TYPES = ['Residential', 'Commercial', 'Hospitality', 'Other']

export default function QuotationForm({ defaultProducts = '' }) {
  const { submit, submitting, status, fieldErrors } = useFormSubmit('/api/quotations')
  const [fileName, setFileName] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    if (!data.get('attachment')?.name) data.delete('attachment')
    submit(data, {
      onSuccess: () => {
        form.reset()
        setFileName('')
      },
    })
  }

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-5 sm:grid-cols-2" noValidate>
      <Field label="Full name" name="name" required error={fieldErrors.name}>
        <input id="name" name="name" className="input" autoComplete="name" required />
      </Field>
      <Field label="Email" name="email" required error={fieldErrors.email}>
        <input id="email" name="email" type="email" className="input" autoComplete="email" required />
      </Field>
      <Field label="Mobile number" name="phone" required error={fieldErrors.phone}>
        <input id="phone" name="phone" type="tel" className="input" autoComplete="tel" placeholder="09XX XXX XXXX" required />
      </Field>
      <Field label="Company (optional)" name="company" error={fieldErrors.company}>
        <input id="company" name="company" className="input" autoComplete="organization" />
      </Field>
      <Field label="Project type" name="project_type" error={fieldErrors.project_type}>
        <select id="project_type" name="project_type" className="input">
          {PROJECT_TYPES.map((t) => <option key={t}>{t}</option>)}
        </select>
      </Field>
      <Field label="Project location" name="location" error={fieldErrors.location}>
        <input id="location" name="location" className="input" placeholder="City / Province" />
      </Field>
      <Field label="Products of interest" name="products" error={fieldErrors.products} className="sm:col-span-2">
        <input id="products" name="products" className="input" defaultValue={defaultProducts} placeholder="e.g. Fluted WPC panels, SPC flooring" />
      </Field>
      <Field label="Project details" name="message" required error={fieldErrors.message} className="sm:col-span-2">
        <textarea
          id="message"
          name="message"
          rows={5}
          className="input resize-y"
          placeholder="Tell us about the area size, preferred colors, and timeline."
          required
        />
      </Field>

      <div className="sm:col-span-2">
        <label className="flex cursor-pointer items-center gap-3 rounded-md border border-dashed border-neutral-300 px-4 py-3 text-sm text-neutral-600 hover:border-brand-600">
          <Paperclip className="size-4 shrink-0 text-brand-600" />
          <span className={fileName ? 'min-w-0 truncate' : 'min-w-0'}>{fileName || 'Attach your floor plan or drawings (PDF, JPG, PNG, DWG — max 10 MB)'}</span>
          <input
            type="file"
            name="attachment"
            accept=".pdf,.jpg,.jpeg,.png,.dwg,.dxf"
            className="sr-only"
            onChange={(e) => setFileName(e.target.files?.[0]?.name ?? '')}
          />
        </label>
        {fieldErrors.attachment && <p className="mt-1 text-xs text-red-600">{fieldErrors.attachment}</p>}
      </div>

      <div className="flex flex-col gap-4 sm:col-span-2">
        <FormStatus status={status} />
        <button type="submit" className="btn btn-primary self-start" disabled={submitting}>
          {submitting && <LoaderCircle className="size-4 animate-spin" />}
          {submitting ? 'Sending…' : 'Send Request'}
        </button>
      </div>
    </form>
  )
}
