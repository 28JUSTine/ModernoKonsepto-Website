import { useState } from 'react'
import { apiPost } from '../../lib/api'
import Field from './Field'

export default function QuotationForm({ defaultProducts = '' }) {
  const [location, setLocation] = useState('')
  const [error, setError] = useState('')
  const [pages, setPages] = useState([])
  const [submitting, setSubmitting] = useState(false)

  function openMessenger(page) {
    if (!page.messenger_url) return
    try {
      const url = new URL(page.messenger_url)
      if (defaultProducts && !url.searchParams.has('text')) {
        url.searchParams.set('text', `Quotation for ${defaultProducts}`)
      }
      window.location.assign(url.toString())
    } catch {
      window.location.assign(page.messenger_url)
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setPages([])
    if (location.trim().length < 2) {
      setError('Enter the city or municipality.')
      return
    }
    setSubmitting(true)
    try {
      const matches = await apiPost('/api/quotation-pages', { location: location.trim() })
      if (matches.length === 1 && matches[0].messenger_url) {
        openMessenger(matches[0])
        return
      }
      setPages(matches)
    } catch (err) {
      setError(err.message || 'That location could not be matched.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-5" noValidate>
      {defaultProducts && <p className="text-sm text-neutral-600">Quotation for {defaultProducts}.</p>}
      <Field label="Location" name="location" required error={error}>
        <input
          id="location"
          className="input"
          value={location}
          onChange={(event) => setLocation(event.target.value)}
          placeholder="City or municipality, such as Bacoor"
          required
        />
      </Field>
      <button type="submit" className="btn btn-primary w-fit" disabled={submitting}>
        {submitting ? 'Finding the page…' : 'Request Quotation'}
      </button>
      {pages.length > 0 && (
        <div className="grid gap-3">
          <p className="text-sm text-neutral-700">Choose the page nearest to {location.trim()}.</p>
          {pages.map((page) => (
            <div key={page.id} className="rounded-xl border border-neutral-200 p-4">
              <p className="font-medium">{page.name}</p>
              <p className="mt-1 text-sm text-neutral-600">{page.city || 'Location not set'}</p>
              {page.messenger_url ? (
                <button type="button" className="btn btn-primary mt-3" onClick={() => openMessenger(page)}>
                  Open Messenger
                </button>
              ) : (
                <p className="mt-3 text-sm text-neutral-600">The Messenger link for this page is not set yet.</p>
              )}
            </div>
          ))}
        </div>
      )}
    </form>
  )
}
