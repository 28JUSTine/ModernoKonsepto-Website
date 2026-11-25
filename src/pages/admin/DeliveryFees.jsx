import { useState } from 'react'
import Field from '../../components/forms/Field'
import { ErrorMessage, Loading } from '../../components/Status'
import { useApi } from '../../hooks/useApi'
import { apiDelete, apiPost, apiPut } from '../../lib/api'

export default function DeliveryFees() {
  const fees = useApi('/api/admin/delivery-fees')
  const [rows, setRows] = useState(null)
  const [municipality, setMunicipality] = useState('')
  const [fee, setFee] = useState('')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')

  const list = rows ?? fees.data

  function draft(municipalityValue, feeValue) {
    const next = {}
    if (!municipalityValue || municipalityValue.trim().length < 2) next.municipality = 'Enter the municipality.'
    if (feeValue === '' || Number.isNaN(Number(feeValue)) || Number(feeValue) < 0) next.fee = 'Enter a fee of 0 or more.'
    return next
  }

  async function add(event) {
    event.preventDefault()
    const next = draft(municipality, fee)
    setErrors(next)
    setFormError('')
    if (Object.keys(next).length) return
    try {
      const created = await apiPost('/api/admin/delivery-fees', { municipality: municipality.trim(), fee: Number(fee) })
      setRows([...(list || []), created].sort((a, b) => a.municipality.localeCompare(b.municipality)))
      setMunicipality('')
      setFee('')
    } catch (err) {
      setFormError(err.message)
    }
  }

  async function save(row, municipalityValue, feeValue) {
    const next = draft(municipalityValue, feeValue)
    if (Object.keys(next).length) {
      setFormError(next.municipality || next.fee)
      return
    }
    setFormError('')
    try {
      const updated = await apiPut(`/api/admin/delivery-fees/${row.id}`, { municipality: municipalityValue.trim(), fee: Number(feeValue) })
      setRows(list.map((item) => (item.id === row.id ? updated : item)))
    } catch (err) {
      setFormError(err.message)
    }
  }

  async function remove(row) {
    if (!window.confirm(`Remove the fee for ${row.municipality}?`)) return
    try {
      await apiDelete(`/api/admin/delivery-fees/${row.id}`)
      setRows(list.filter((item) => item.id !== row.id))
    } catch (err) {
      setFormError(err.message)
    }
  }

  if (fees.loading) return <Loading />
  if (fees.error) return <ErrorMessage error={fees.error} />

  return (
    <div className="grid gap-8">
      <p className="max-w-2xl text-sm text-neutral-600">No municipalities are loaded yet. Add a rate for each place you deliver to. The order form will use these rates in the next phase.</p>
      <form onSubmit={add} className="grid gap-4 rounded-2xl border border-neutral-200 p-5 sm:grid-cols-[1fr_160px_auto] sm:items-end">
        <Field label="Municipality" name="municipality" required error={errors.municipality}>
          <input id="municipality" className="input" value={municipality} onChange={(event) => setMunicipality(event.target.value)} />
        </Field>
        <Field label="Fee" name="fee" required error={errors.fee}>
          <input id="fee" type="number" min="0" step="0.01" className="input" value={fee} onChange={(event) => setFee(event.target.value)} />
        </Field>
        <button type="submit" className="btn btn-primary">Add fee</button>
      </form>
      {formError && <p className="text-sm text-red-600">{formError}</p>}
      <ul className="divide-y divide-neutral-200 border-y border-neutral-200">
        {(list || []).map((row) => (
          <FeeRow key={row.id} row={row} onSave={save} onDelete={remove} />
        ))}
      </ul>
      {list?.length === 0 && <p className="text-sm text-neutral-500">No delivery fees yet.</p>}
    </div>
  )
}

function FeeRow({ row, onSave, onDelete }) {
  const [municipality, setMunicipality] = useState(row.municipality)
  const [fee, setFee] = useState(row.fee)

  return (
    <li className="grid gap-3 py-4 sm:grid-cols-[1fr_160px_auto] sm:items-center">
      <input className="input" aria-label={`Municipality for fee ${row.id}`} value={municipality} onChange={(event) => setMunicipality(event.target.value)} />
      <input className="input" aria-label={`Fee for ${row.municipality}`} type="number" min="0" step="0.01" value={fee} onChange={(event) => setFee(event.target.value)} />
      <div className="flex gap-3">
        <button type="button" className="btn btn-outline" onClick={() => onSave(row, municipality, fee)}>Save</button>
        <button type="button" className="text-sm text-red-600" onClick={() => onDelete(row)}>Delete</button>
      </div>
    </li>
  )
}
