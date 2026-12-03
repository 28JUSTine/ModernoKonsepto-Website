import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import Pager from '../../components/Pager'
import { ErrorMessage, Loading } from '../../components/Status'
import { useApi } from '../../hooks/useApi'
import { apiDelete, apiPost } from '../../lib/api'

export default function Materials() {
  const [page, setPage] = useState(1)
  const [reload, setReload] = useState(0)
  const [query, setQuery] = useState('')
  const materials = useApi(`/api/admin/materials?page=${page}&q=${encodeURIComponent(query)}&reload=${reload}`)
  const [error, setError] = useState('')
  const [uploadMessage, setUploadMessage] = useState(() => sessionStorage.getItem('mk-material-upload') || '')
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    sessionStorage.removeItem('mk-material-upload')
  }, [])

  async function remove(item) {
    if (!window.confirm(`Delete ${item.name}?`)) return
    setError('')
    try {
      await apiDelete(`/api/admin/materials/${item.id}`)
      setReload((current) => current + 1)
    } catch (err) {
      setError(err.message)
    }
  }

  async function upload(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setError('')
    setUploadMessage('')
    setUploading(true)
    try {
      const body = new FormData()
      body.append('file', file)
      const result = await apiPost('/api/admin/materials/upload', body)
      const problems = result.errors?.length ? ` ${result.errors.length} row${result.errors.length === 1 ? '' : 's'} need a look.` : ''
      sessionStorage.setItem('mk-material-upload', `Added ${result.created}. Updated ${result.updated}.${problems}`)
      window.location.reload()
    } catch (err) {
      setError(err.message)
    } finally {
      setUploading(false)
    }
  }

  if (materials.loading && !materials.data) return <Loading />
  if (materials.error) return <ErrorMessage error={materials.error} />

  const rows = materials.data?.items ?? []

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <input
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setPage(1)
          }}
          placeholder="Search materials"
          className="input sm:max-w-xs"
          aria-label="Search materials"
        />
        <div className="flex flex-wrap gap-3">
          <a className="btn btn-outline" href="/api/admin/materials/template.xlsx">Excel template</a>
          <label className="btn btn-outline cursor-pointer">
            {uploading ? 'Uploading…' : 'Upload Excel'}
            <input type="file" accept=".xlsx" className="sr-only" onChange={upload} disabled={uploading} />
          </label>
          <Link to="/admin/materials/new" className="btn btn-primary">Add material</Link>
        </div>
      </div>
      {uploadMessage && <p className="mt-4 text-sm text-neutral-700">{uploadMessage}</p>}
      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-neutral-200 text-xs tracking-wider text-neutral-500 uppercase">
            <tr>
              <th className="py-3 pr-4 font-medium">Material</th>
              <th className="py-3 pr-4 font-medium">Shade</th>
              <th className="py-3 pr-4 font-medium">Warehouse</th>
              <th className="py-3 pr-4 font-medium">Internal code</th>
              <th className="py-3 pr-4 font-medium">Selling price</th>
              <th className="py-3 pr-4 font-medium">Cost</th>
              <th className="py-3 font-medium"> </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((item) => (
              <tr key={item.id} className="border-b border-neutral-100">
                <td className="py-3 pr-4">
                  <div className="font-medium">{item.name}</div>
                  <div className="text-neutral-500">{item.subcategory}</div>
                </td>
                <td className="py-3 pr-4">{item.shade || '—'}</td>
                <td className="py-3 pr-4">{item.warehouse || '—'}</td>
                <td className="py-3 pr-4">{item.internal_code || '—'}</td>
                <td className="py-3 pr-4">{item.selling_price?.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</td>
                <td className="py-3 pr-4">{item.cost == null ? '—' : item.cost.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</td>
                <td className="py-3 text-right whitespace-nowrap">
                  <Link to={`/admin/materials/${item.id}`} className="underline decoration-brand-500 decoration-2 underline-offset-4">Edit</Link>
                  <button type="button" onClick={() => remove(item)} className="ml-4 text-red-600">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className="py-10 text-center text-neutral-500">No materials match that search.</p>}
      </div>
      <Pager page={page} total={materials.data?.total ?? 0} onPage={setPage} />
    </div>
  )
}
