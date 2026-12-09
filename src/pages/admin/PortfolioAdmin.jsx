import { useState } from 'react'
import MaterialPicker from '../../components/MaterialPicker'
import { ErrorMessage, Loading } from '../../components/Status'
import { useApi } from '../../hooks/useApi'
import { apiDelete, apiPost, apiPut, mediaUrl } from '../../lib/api'

const EMPTY = {
  title: '',
  body: '',
  location: '',
  sector: '',
  year: '',
  image_url: '',
  material_ids: [''],
}

function formFrom(project) {
  return {
    title: project.title || '',
    body: project.body || project.summary || '',
    location: project.location || '',
    sector: project.sector || '',
    year: String(project.year || ''),
    image_url: project.image || '',
    material_ids: (project.materials || []).map((item) => String(item.id)).concat(''),
  }
}

export default function PortfolioAdmin() {
  const lookups = useApi('/api/admin/order-form')
  const projects = useApi('/api/admin/portfolio')
  const [rows, setRows] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (projects.loading || lookups.loading) return <Loading />
  if (projects.error || lookups.error) return <ErrorMessage error={projects.error || lookups.error} />

  const list = rows ?? projects.data
  const materials = lookups.data?.materials || []

  function payload() {
    return {
      title: form.title.trim(),
      body: form.body.trim(),
      location: form.location.trim(),
      sector: form.sector.trim(),
      year: form.year.trim(),
      image_url: form.image_url,
      material_ids: form.material_ids.filter(Boolean).map(Number),
    }
  }

  async function save(event) {
    event.preventDefault()
    setError('')
    if (form.title.trim().length < 2) {
      setError('Enter a project title.')
      return
    }
    setBusy(true)
    try {
      if (editingId) {
        const updated = await apiPut(`/api/admin/portfolio/${editingId}`, payload())
        setRows(list.map((row) => (row.id === editingId ? updated : row)))
      } else {
        const created = await apiPost('/api/admin/portfolio', payload())
        setRows([created, ...list])
      }
      setForm(EMPTY)
      setEditingId(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function remove(row) {
    if (!window.confirm(`Delete ${row.title}?`)) return
    setError('')
    try {
      await apiDelete(`/api/admin/portfolio/${row.id}`)
      setRows(list.filter((item) => item.id !== row.id))
      if (editingId === row.id) {
        setForm(EMPTY)
        setEditingId(null)
      }
    } catch (err) {
      setError(err.message)
    }
  }

  async function upload(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setBusy(true)
    setError('')
    try {
      const body = new FormData()
      body.append('file', file)
      const result = await apiPost('/api/admin/portfolio/images', body)
      setForm((current) => ({ ...current, image_url: result.url }))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="grid max-w-3xl gap-8">
      <form onSubmit={save} className="grid gap-3">
        <h2 className="text-lg font-medium">{editingId ? 'Edit project' : 'Add project'}</h2>
        <input className="input" placeholder="Title" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} />
        <textarea className="input min-h-28" placeholder="Project details, materials, and accessories" value={form.body} onChange={(event) => setForm({ ...form, body: event.target.value })} />
        <div className="grid gap-3 sm:grid-cols-3">
          <input className="input" placeholder="Location" value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} />
          <input className="input" placeholder="Sector" value={form.sector} onChange={(event) => setForm({ ...form, sector: event.target.value })} />
          <input className="input" placeholder="Year" value={form.year} onChange={(event) => setForm({ ...form, year: event.target.value })} />
        </div>
        {form.material_ids.map((value, index) => (
          <MaterialPicker
            key={`material-${index}`}
            materials={materials}
            value={value}
            lineNumber={index + 1}
            onChange={(next) => {
              const materialIds = form.material_ids.map((item, itemIndex) => (itemIndex === index ? next : item))
              setForm({ ...form, material_ids: materialIds })
            }}
          />
        ))}
        {form.image_url && <img src={mediaUrl(form.image_url)} alt="" className="max-h-40 rounded-md border border-neutral-200" />}
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex flex-wrap gap-3">
          <button type="button" className="btn btn-outline w-fit" onClick={() => setForm({ ...form, material_ids: [...form.material_ids, ''] })}>
            Add material
          </button>
          <label className="btn btn-outline w-fit">
            {busy ? 'Uploading…' : 'Upload image'}
            <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={upload} />
          </label>
          <button type="submit" className="btn btn-primary w-fit" disabled={busy}>{editingId ? 'Save project' : 'Add project'}</button>
          {editingId && (
            <button type="button" className="btn btn-outline" onClick={() => { setEditingId(null); setForm(EMPTY) }}>Cancel</button>
          )}
        </div>
      </form>

      <ul className="divide-y divide-neutral-100">
        {list.map((project) => (
          <li key={project.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <span>
              <span className="block font-medium">{project.title}</span>
              <span className="block text-sm text-neutral-600">{project.location} · {project.year}</span>
            </span>
            <span className="flex gap-3 text-sm">
              <button type="button" className="underline decoration-brand-500 decoration-2 underline-offset-4" onClick={() => { setEditingId(project.id); setForm(formFrom(project)) }}>Edit</button>
              <button type="button" className="text-red-600" onClick={() => remove(project)}>Delete</button>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
