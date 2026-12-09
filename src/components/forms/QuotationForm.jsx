import { useState } from 'react'
import { apiPost, mediaUrl } from '../../lib/api'
import { brandSrc } from '../../lib/brands'
import Field from './Field'

function pageLogo(page) {
  if (page.logo_url) return mediaUrl(page.logo_url)
  return brandSrc(page.name)
}

const FAR_KM = 80

export default function QuotationForm({ defaultProducts = '' }) {
  const [location, setLocation] = useState('')
  const [error, setError] = useState('')
  const [pages, setPages] = useState([])
  const [note, setNote] = useState('')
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

  function suggestionNote(place, recognized, matches) {
    if (!recognized) {
      return 'That place is not on the list yet. This is the nearest branch.'
    }
    if (matches.length === 1) return `Nearest branch to ${place}.`
    return `These branches are nearest to ${place}.`
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setPages([])
    setNote('')
    const place = location.trim()
    if (place.length < 2) {
      setError('Enter the city or municipality.')
      return
    }
    setSubmitting(true)
    try {
      const result = await apiPost('/api/quotation-pages', { location: place })
      const matches = result.pages ?? []
      if (matches.length === 0) {
        setError('No branch has been added yet.')
        return
      }
      const nearest = matches[0]
      const recognized = result.recognized !== false
      const far = !recognized || (nearest.distance_km != null && nearest.distance_km > FAR_KM)
      if (matches.length === 1 && nearest.messenger_url && !far) {
        openMessenger(nearest)
        return
      }
      setNote(suggestionNote(place, recognized, matches))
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
        {submitting ? 'Finding the nearest branch…' : 'Request Quotation'}
      </button>
      {pages.length > 0 && (
        <div className="grid gap-3">
          <p className="text-sm text-neutral-700">{note}</p>
          {pages.map((page) => (
            <div key={page.id} className="rounded-xl border border-neutral-200 p-4">
              <div className="flex items-center gap-3">
                {pageLogo(page) && <img src={pageLogo(page)} alt="" className="h-12 w-12 object-contain" />}
                <div>
                  <p className="font-medium">{page.name}</p>
                  <p className="mt-1 text-sm text-neutral-600">{page.city || 'Location not set'}</p>
                </div>
              </div>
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
