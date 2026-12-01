import { useState } from 'react'
import Field from '../../components/forms/Field'
import { ErrorMessage, Loading } from '../../components/Status'
import { useApi } from '../../hooks/useApi'
import { apiDelete, apiPost, apiPut } from '../../lib/api'

export default function DeliveryFees() {
  const delivery = useApi('/api/admin/delivery-fees')
  const assistance = useApi('/api/admin/assistance-fees')
  const discounts = useApi('/api/admin/discount-types')

  if (delivery.loading || assistance.loading || discounts.loading) return <Loading />
  const failed = delivery.error || assistance.error || discounts.error
  if (failed) return <ErrorMessage error={failed} />

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <DiscountColumn initial={discounts.data} />
      <DeliveryColumn initial={delivery.data} />
      <AssistanceColumn initial={assistance.data} />
    </div>
  )
}

function DiscountColumn({ initial }) {
  const [rows, setRows] = useState(initial)
  const [name, setName] = useState('')
  const [percent, setPercent] = useState('')
  const [error, setError] = useState('')

  async function add(event) {
    event.preventDefault()
    const problem = namedPercent(name, percent)
    setError(problem)
    if (problem) return
    try {
      const created = await apiPost('/api/admin/discount-types', { name: name.trim(), percent: Number(percent) })
      setRows([...rows, created].sort((a, b) => a.name.localeCompare(b.name)))
      setName('')
      setPercent('')
    } catch (err) {
      setError(err.message)
    }
  }

  async function save(row, nextName, nextPercent) {
    const problem = namedPercent(nextName, nextPercent)
    if (problem) {
      setError(problem)
      return
    }
    setError('')
    try {
      const updated = await apiPut(`/api/admin/discount-types/${row.id}`, {
        name: nextName.trim(),
        percent: Number(nextPercent),
      })
      setRows(rows.map((item) => (item.id === row.id ? updated : item)))
    } catch (err) {
      setError(err.message)
    }
  }

  async function remove(row) {
    if (!window.confirm(`Delete the ${row.name} discount?`)) return
    try {
      await apiDelete(`/api/admin/discount-types/${row.id}`)
      setRows(rows.filter((item) => item.id !== row.id))
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="grid content-start gap-4">
      <h2 className="text-lg font-medium">Discount</h2>
      <form onSubmit={add} className="grid gap-3 rounded-2xl border border-neutral-200 p-4">
        <Field label="Discount type" name="discount-name">
          <input id="discount-name" className="input" value={name} onChange={(event) => setName(event.target.value)} />
        </Field>
        <Field label="Percent" name="discount-percent">
          <input id="discount-percent" className="input" type="number" min="0" max="100" step="0.01" value={percent} onChange={(event) => setPercent(event.target.value)} />
        </Field>
        <button type="submit" className="btn btn-primary">Add discount</button>
      </form>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <ul className="divide-y divide-neutral-200 border-y border-neutral-200">
        {rows.map((row) => (
          <NamedRow
            key={row.id}
            row={row}
            amountKey="percent"
            amountLabel="Percent"
            onSave={save}
            onDelete={remove}
          />
        ))}
      </ul>
      {rows.length === 0 && <p className="text-sm text-neutral-500">No discounts yet.</p>}
    </section>
  )
}

function DeliveryColumn({ initial }) {
  const [rows, setRows] = useState(initial)
  const [municipality, setMunicipality] = useState('')
  const [fee, setFee] = useState('')
  const [error, setError] = useState('')

  async function add(event) {
    event.preventDefault()
    const problem = placeAndFee(municipality, fee)
    setError(problem)
    if (problem) return
    try {
      const created = await apiPost('/api/admin/delivery-fees', { municipality: municipality.trim(), fee: Number(fee) })
      setRows([...rows, created].sort((a, b) => a.municipality.localeCompare(b.municipality)))
      setMunicipality('')
      setFee('')
    } catch (err) {
      setError(err.message)
    }
  }

  async function save(row, nextPlace, nextFee) {
    const problem = placeAndFee(nextPlace, nextFee)
    if (problem) {
      setError(problem)
      return
    }
    setError('')
    try {
      const updated = await apiPut(`/api/admin/delivery-fees/${row.id}`, {
        municipality: nextPlace.trim(),
        fee: Number(nextFee),
      })
      setRows(rows.map((item) => (item.id === row.id ? updated : item)))
    } catch (err) {
      setError(err.message)
    }
  }

  async function remove(row) {
    if (!window.confirm(`Remove the fee for ${row.municipality}?`)) return
    try {
      await apiDelete(`/api/admin/delivery-fees/${row.id}`)
      setRows(rows.filter((item) => item.id !== row.id))
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="grid content-start gap-4">
      <h2 className="text-lg font-medium">Delivery fee</h2>
      <form onSubmit={add} className="grid gap-3 rounded-2xl border border-neutral-200 p-4">
        <Field label="Municipality" name="municipality">
          <input id="municipality" className="input" value={municipality} onChange={(event) => setMunicipality(event.target.value)} />
        </Field>
        <Field label="Fee" name="delivery-fee">
          <input id="delivery-fee" className="input" type="number" min="0" step="0.01" value={fee} onChange={(event) => setFee(event.target.value)} />
        </Field>
        <button type="submit" className="btn btn-primary">Add delivery fee</button>
      </form>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <ul className="divide-y divide-neutral-200 border-y border-neutral-200">
        {rows.map((row) => (
          <PlaceRow key={row.id} row={row} onSave={save} onDelete={remove} />
        ))}
      </ul>
      {rows.length === 0 && <p className="text-sm text-neutral-500">No delivery fees yet.</p>}
    </section>
  )
}

function AssistanceColumn({ initial }) {
  const [rows, setRows] = useState(initial)
  const [name, setName] = useState('')
  const [fee, setFee] = useState('')
  const [error, setError] = useState('')

  async function add(event) {
    event.preventDefault()
    const problem = namedFee(name, fee)
    setError(problem)
    if (problem) return
    try {
      const created = await apiPost('/api/admin/assistance-fees', { name: name.trim(), fee: Number(fee) })
      setRows([...rows, created].sort((a, b) => a.name.localeCompare(b.name)))
      setName('')
      setFee('')
    } catch (err) {
      setError(err.message)
    }
  }

  async function save(row, nextName, nextFee) {
    const problem = namedFee(nextName, nextFee)
    if (problem) {
      setError(problem)
      return
    }
    setError('')
    try {
      const updated = await apiPut(`/api/admin/assistance-fees/${row.id}`, { name: nextName.trim(), fee: Number(nextFee) })
      setRows(rows.map((item) => (item.id === row.id ? updated : item)))
    } catch (err) {
      setError(err.message)
    }
  }

  async function remove(row) {
    if (!window.confirm(`Delete ${row.name}?`)) return
    try {
      await apiDelete(`/api/admin/assistance-fees/${row.id}`)
      setRows(rows.filter((item) => item.id !== row.id))
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="grid content-start gap-4">
      <h2 className="text-lg font-medium">Assistance fee</h2>
      <form onSubmit={add} className="grid gap-3 rounded-2xl border border-neutral-200 p-4">
        <Field label="Assistance" name="assistance-name">
          <input id="assistance-name" className="input" value={name} onChange={(event) => setName(event.target.value)} />
        </Field>
        <Field label="Fee" name="assistance-fee">
          <input id="assistance-fee" className="input" type="number" min="0" step="0.01" value={fee} onChange={(event) => setFee(event.target.value)} />
        </Field>
        <button type="submit" className="btn btn-primary">Add assistance fee</button>
      </form>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <ul className="divide-y divide-neutral-200 border-y border-neutral-200">
        {rows.map((row) => (
          <NamedRow key={row.id} row={row} amountKey="fee" amountLabel="Fee" onSave={save} onDelete={remove} />
        ))}
      </ul>
      {rows.length === 0 && <p className="text-sm text-neutral-500">No assistance fees yet.</p>}
    </section>
  )
}

function namedPercent(name, percent) {
  if (!name.trim() || name.trim().length < 2) return 'Enter the discount type.'
  if (percent === '' || Number.isNaN(Number(percent)) || Number(percent) < 0 || Number(percent) > 100) {
    return 'Enter a percent from 0 to 100.'
  }
  return ''
}

function namedFee(name, fee) {
  if (!name.trim() || name.trim().length < 2) return 'Enter a name.'
  if (fee === '' || Number.isNaN(Number(fee)) || Number(fee) < 0) return 'Enter a fee of 0 or more.'
  return ''
}

function placeAndFee(place, fee) {
  if (!place.trim() || place.trim().length < 2) return 'Enter the municipality.'
  if (fee === '' || Number.isNaN(Number(fee)) || Number(fee) < 0) return 'Enter a fee of 0 or more.'
  return ''
}

function NamedRow({ row, amountKey, amountLabel, onSave, onDelete }) {
  const [name, setName] = useState(row.name)
  const [amount, setAmount] = useState(row[amountKey])

  return (
    <li className="grid gap-2 py-4">
      <input className="input" aria-label={`Name for ${row.name}`} value={name} onChange={(event) => setName(event.target.value)} />
      <input className="input" aria-label={`${amountLabel} for ${row.name}`} type="number" min="0" step="0.01" value={amount} onChange={(event) => setAmount(event.target.value)} />
      <div className="flex gap-3">
        <button type="button" className="btn btn-outline" onClick={() => onSave(row, name, amount)}>Save</button>
        <button type="button" className="text-sm text-red-600" onClick={() => onDelete(row)}>Delete</button>
      </div>
    </li>
  )
}

function PlaceRow({ row, onSave, onDelete }) {
  const [place, setPlace] = useState(row.municipality)
  const [fee, setFee] = useState(row.fee)

  return (
    <li className="grid gap-2 py-4">
      <input className="input" aria-label={`Municipality for ${row.municipality}`} value={place} onChange={(event) => setPlace(event.target.value)} />
      <input className="input" aria-label={`Fee for ${row.municipality}`} type="number" min="0" step="0.01" value={fee} onChange={(event) => setFee(event.target.value)} />
      <div className="flex gap-3">
        <button type="button" className="btn btn-outline" onClick={() => onSave(row, place, fee)}>Save</button>
        <button type="button" className="text-sm text-red-600" onClick={() => onDelete(row)}>Delete</button>
      </div>
    </li>
  )
}
