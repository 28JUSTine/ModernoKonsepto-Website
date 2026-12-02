import { useState } from 'react'
import Field from '../../components/forms/Field'
import Pager from '../../components/Pager'
import { ErrorMessage, Loading } from '../../components/Status'
import { useApi } from '../../hooks/useApi'
import { apiDelete, apiPost, apiPut } from '../../lib/api'

const EMPTY = { name: '', short_name: '', description: '' }

export default function Categories() {
  const [page, setPage] = useState(1)
  const [reload, setReload] = useState(0)
  const categories = useApi(`/api/admin/categories?page=${page}&reload=${reload}`)
  const [draft, setDraft] = useState(EMPTY)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')
  const list = categories.data?.items ?? []

  function startEdit(row) {
    setEditingId(row.id)
    setDraft({ name: row.name, short_name: row.short_name, description: row.description || '' })
    setError('')
  }

  function cancelEdit() {
    setEditingId(null)
    setDraft(EMPTY)
  }

  async function save(event) {
    event.preventDefault()
    setError('')
    if (draft.name.trim().length < 2 || draft.short_name.trim().length < 2) {
      setError('Enter a name and a short name of at least 2 characters.')
      return
    }
    const body = {
      name: draft.name.trim(),
      short_name: draft.short_name.trim(),
      description: draft.description.trim(),
    }
    try {
      if (editingId) await apiPut(`/api/admin/categories/${editingId}`, body)
      else {
        await apiPost('/api/admin/categories', body)
        setPage(1)
      }
      setReload((current) => current + 1)
      cancelEdit()
    } catch (err) {
      setError(err.message)
    }
  }

  async function remove(row) {
    if (!window.confirm(`Delete ${row.name}?`)) return
    setError('')
    try {
      await apiDelete(`/api/admin/categories/${row.id}`)
      setReload((current) => current + 1)
      if (editingId === row.id) cancelEdit()
    } catch (err) {
      setError(err.message)
    }
  }

  if (categories.loading && !categories.data) return <Loading />
  if (categories.error) return <ErrorMessage error={categories.error} />

  return (
    <div className="grid gap-8">
      <form onSubmit={save} className="grid max-w-xl gap-4 rounded-2xl border border-neutral-200 p-5">
        <h2 className="text-lg font-medium">{editingId ? 'Edit category' : 'Add category'}</h2>
        <Field label="Name" name="category-name" required>
          <input id="category-name" className="input" value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
        </Field>
        <Field label="Short name" name="short-name" required>
          <input id="short-name" className="input" value={draft.short_name} onChange={(event) => setDraft({ ...draft, short_name: event.target.value })} />
        </Field>
        <Field label="Description" name="category-description">
          <textarea id="category-description" className="input min-h-24" value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} />
        </Field>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex gap-3">
          <button type="submit" className="btn btn-primary">{editingId ? 'Save category' : 'Add category'}</button>
          {editingId && <button type="button" className="btn btn-outline" onClick={cancelEdit}>Cancel</button>}
        </div>
      </form>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-neutral-200 text-xs tracking-wider text-neutral-500 uppercase">
            <tr>
              <th className="py-3 pr-4 font-medium">Category</th>
              <th className="py-3 pr-4 font-medium">Materials</th>
              <th className="py-3 font-medium"> </th>
            </tr>
          </thead>
          <tbody>
            {list.map((row) => (
              <tr key={row.id} className="border-b border-neutral-100">
                <td className="py-3 pr-4">
                  <div className="font-medium">{row.name}</div>
                  <div className="text-neutral-500">{row.short_name}</div>
                </td>
                <td className="py-3 pr-4">{row.product_count}</td>
                <td className="py-3 text-right whitespace-nowrap">
                  <button type="button" onClick={() => startEdit(row)} className="underline decoration-brand-500 decoration-2 underline-offset-4">Edit</button>
                  <button type="button" onClick={() => remove(row)} className="ml-4 text-red-600">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pager page={page} total={categories.data?.total ?? 0} onPage={setPage} />
    </div>
  )
}
