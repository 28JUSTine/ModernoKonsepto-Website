import { useState } from 'react'
import { ErrorMessage, Loading } from '../../components/Status'
import { useApi } from '../../hooks/useApi'
import { apiDelete, apiPost, apiPut } from '../../lib/api'
import { brandSrc } from '../../lib/brands'

function NameList({ title, help, path, rows, onChange, showBrand = false }) {
  const [name, setName] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editingName, setEditingName] = useState('')
  const [error, setError] = useState('')

  async function add(event) {
    event.preventDefault()
    setError('')
    if (name.trim().length < 2) {
      setError('Enter a name of at least 2 characters.')
      return
    }
    try {
      const created = await apiPost(path, { name: name.trim() })
      onChange([...rows, created])
      setName('')
    } catch (err) {
      setError(err.message)
    }
  }

  async function save(row) {
    setError('')
    if (editingName.trim().length < 2) {
      setError('Enter a name of at least 2 characters.')
      return
    }
    try {
      const updated = await apiPut(`${path}/${row.id}`, { name: editingName.trim() })
      onChange(rows.map((item) => (item.id === row.id ? updated : item)))
      setEditingId(null)
    } catch (err) {
      setError(err.message)
    }
  }

  async function remove(row) {
    if (!window.confirm(`Delete ${row.name}?`)) return
    setError('')
    try {
      await apiDelete(`${path}/${row.id}`)
      onChange(rows.filter((item) => item.id !== row.id))
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="rounded-2xl border border-neutral-200 p-5">
      <h2 className="text-lg font-medium">{title}</h2>
      <p className="mt-2 text-sm text-neutral-600">{help}</p>
      <form onSubmit={add} className="mt-4 flex flex-col gap-3 sm:flex-row">
        <input className="input" aria-label={`${title} name`} value={name} onChange={(event) => setName(event.target.value)} />
        <button type="submit" className="btn btn-primary">Add</button>
      </form>
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      <ul className="mt-4 divide-y divide-neutral-100">
        {rows.map((row) => (
          <li key={row.id} className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between">
            {editingId === row.id ? (
              <input className="input" value={editingName} onChange={(event) => setEditingName(event.target.value)} />
            ) : (
              <span className="flex items-center gap-3">
                {showBrand && brandSrc(row.name) && (
                  <img src={brandSrc(row.name)} alt="" className="h-10 w-10 object-contain" />
                )}
                <span>{row.name}</span>
              </span>
            )}
            <div className="flex gap-3 text-sm">
              {editingId === row.id ? (
                <button type="button" onClick={() => save(row)} className="underline decoration-brand-500 decoration-2 underline-offset-4">Save</button>
              ) : (
                <button type="button" onClick={() => { setEditingId(row.id); setEditingName(row.name) }} className="underline decoration-brand-500 decoration-2 underline-offset-4">Edit</button>
              )}
              <button type="button" onClick={() => remove(row)} className="text-red-600">Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function SalesSetup() {
  const pages = useApi('/api/admin/page-names')
  const modes = useApi('/api/admin/delivery-modes')
  const [pageRows, setPageRows] = useState(null)
  const [modeRows, setModeRows] = useState(null)

  if (pages.loading || modes.loading) return <Loading />
  if (pages.error || modes.error) return <ErrorMessage error={pages.error || modes.error} />

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <NameList
        title="Pages"
        help="Buyers choose one of these when they place an order. The name is printed on the delivery receipt."
        path="/api/admin/page-names"
        rows={pageRows ?? pages.data}
        onChange={setPageRows}
        showBrand
      />
      <NameList
        title="Delivery modes"
        help="These are the delivery choices on an order."
        path="/api/admin/delivery-modes"
        rows={modeRows ?? modes.data}
        onChange={setModeRows}
      />
    </div>
  )
}
