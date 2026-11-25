import { useState } from 'react'
import { ErrorMessage, Loading } from '../../components/Status'
import { useApi } from '../../hooks/useApi'
import { apiPut } from '../../lib/api'

export default function PaymentModes() {
  const modes = useApi('/api/admin/payment-modes')
  const [rows, setRows] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const list = rows ?? modes.data

  async function save(row, details, active) {
    setMessage('')
    setError('')
    if (!details.trim()) {
      setError('Payment details cannot be empty.')
      return
    }
    try {
      const updated = await apiPut(`/api/admin/payment-modes/${row.id}`, { details: details.trim(), active })
      setRows(list.map((item) => (item.id === row.id ? updated : item)))
      setMessage(`${updated.name} saved.`)
    } catch (err) {
      setError(err.message)
    }
  }

  if (modes.loading) return <Loading />
  if (modes.error) return <ErrorMessage error={modes.error} />

  return (
    <div className="grid gap-6">
      <p className="max-w-2xl text-sm text-neutral-600">These are the four payment methods. The text is mock data until you paste the real GCash, bank, or card instructions.</p>
      {message && <p className="text-sm">{message}</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}
      {list.map((row) => (
        <ModeCard key={row.id} row={row} onSave={save} />
      ))}
    </div>
  )
}

function ModeCard({ row, onSave }) {
  const [details, setDetails] = useState(row.details)
  const [active, setActive] = useState(row.active)

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        onSave(row, details, active)
      }}
      className="rounded-2xl border border-neutral-200 p-5"
    >
      <h2 className="text-lg font-medium">{row.name}</h2>
      <textarea className="input mt-3 min-h-24" aria-label={`${row.name} details`} value={details} onChange={(event) => setDetails(event.target.value)} />
      <label className="mt-3 flex items-center gap-2 text-sm">
        <input type="checkbox" checked={active} onChange={(event) => setActive(event.target.checked)} />
        Available when an order is recorded
      </label>
      <button type="submit" className="btn btn-primary mt-4">Save</button>
    </form>
  )
}
