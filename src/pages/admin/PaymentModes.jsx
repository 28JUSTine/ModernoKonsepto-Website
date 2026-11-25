import { useState } from 'react'
import Field from '../../components/forms/Field'
import { ErrorMessage, Loading } from '../../components/Status'
import { useApi } from '../../hooks/useApi'
import { apiDelete, apiPost, apiPut } from '../../lib/api'

export default function PaymentModes() {
  const modes = useApi('/api/admin/payment-modes')
  const [rows, setRows] = useState(null)
  const [name, setName] = useState('')
  const [details, setDetails] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const list = rows ?? modes.data

  async function add(event) {
    event.preventDefault()
    setMessage('')
    setError('')
    if (name.trim().length < 2 || !details.trim()) {
      setError('Enter a name and the payment instructions.')
      return
    }
    try {
      const created = await apiPost('/api/admin/payment-modes', { name: name.trim(), details: details.trim(), active: true })
      setRows([...(list || []), created])
      setName('')
      setDetails('')
      setMessage(`${created.name} added.`)
    } catch (err) {
      setError(err.message)
    }
  }

  async function save(row, nextName, nextDetails, active) {
    setMessage('')
    setError('')
    if (nextName.trim().length < 2 || !nextDetails.trim()) {
      setError('Enter a name and the payment instructions.')
      return
    }
    try {
      const updated = await apiPut(`/api/admin/payment-modes/${row.id}`, {
        name: nextName.trim(),
        details: nextDetails.trim(),
        active,
      })
      setRows(list.map((item) => (item.id === row.id ? updated : item)))
      setMessage(`${updated.name} saved.`)
    } catch (err) {
      setError(err.message)
    }
  }

  async function remove(row) {
    if (!window.confirm(`Delete ${row.name}?`)) return
    setMessage('')
    setError('')
    try {
      await apiDelete(`/api/admin/payment-modes/${row.id}`)
      setRows(list.filter((item) => item.id !== row.id))
    } catch (err) {
      setError(err.message)
    }
  }

  if (modes.loading) return <Loading />
  if (modes.error) return <ErrorMessage error={modes.error} />

  return (
    <div className="grid gap-6">
      <p className="max-w-2xl text-sm text-neutral-600">Change the name and the instructions buyers see. The text can stay as mock data until you paste the real GCash, bank, or card details.</p>
      <form onSubmit={add} className="grid gap-4 rounded-2xl border border-neutral-200 p-5">
        <Field label="Name" name="new-payment-name">
          <input id="new-payment-name" className="input" value={name} onChange={(event) => setName(event.target.value)} />
        </Field>
        <Field label="Instructions" name="new-payment-details">
          <textarea id="new-payment-details" className="input min-h-24" value={details} onChange={(event) => setDetails(event.target.value)} />
        </Field>
        <button type="submit" className="btn btn-primary w-fit">Add payment mode</button>
      </form>
      {message && <p className="text-sm">{message}</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}
      {list.map((row) => (
        <ModeCard key={row.id} row={row} onSave={save} onDelete={remove} />
      ))}
    </div>
  )
}

function ModeCard({ row, onSave, onDelete }) {
  const [name, setName] = useState(row.name)
  const [details, setDetails] = useState(row.details)
  const [active, setActive] = useState(row.active)

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        onSave(row, name, details, active)
      }}
      className="rounded-2xl border border-neutral-200 p-5"
    >
      <Field label="Name" name={`payment-name-${row.id}`}>
        <input id={`payment-name-${row.id}`} className="input" value={name} onChange={(event) => setName(event.target.value)} />
      </Field>
      <textarea className="input mt-3 min-h-24" aria-label={`${row.name} details`} value={details} onChange={(event) => setDetails(event.target.value)} />
      <label className="mt-3 flex items-center gap-2 text-sm">
        <input type="checkbox" checked={active} onChange={(event) => setActive(event.target.checked)} />
        Available when an order is recorded
      </label>
      <div className="mt-4 flex gap-3">
        <button type="submit" className="btn btn-primary">Save</button>
        <button type="button" className="text-sm text-red-600" onClick={() => onDelete(row)}>Delete</button>
      </div>
    </form>
  )
}
