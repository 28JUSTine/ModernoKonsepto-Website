import { useState } from 'react'
import Field from '../../components/forms/Field'
import { ErrorMessage, Loading } from '../../components/Status'
import { useApi } from '../../hooks/useApi'
import { apiDelete, apiPost, apiPut } from '../../lib/api'
import { formatPesos } from '../../lib/money'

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
  const [kind, setKind] = useState('percent')
  const [value, setValue] = useState('')
  const [error, setError] = useState('')

  async function add(event) {
    event.preventDefault()
    const problem = discountFields(name, kind, value)
    setError(problem)
    if (problem) return
    try {
      const created = await apiPost('/api/admin/discount-types', discountBody(name, kind, value))
      setRows([...rows, created].sort((a, b) => a.name.localeCompare(b.name)))
      setName('')
      setValue('')
    } catch (err) {
      setError(err.message)
    }
  }

  async function save(row, nextName, nextKind, nextValue) {
    const problem = discountFields(nextName, nextKind, nextValue)
    if (problem) {
      setError(problem)
      return
    }
    setError('')
    try {
      const updated = await apiPut(`/api/admin/discount-types/${row.id}`, discountBody(nextName, nextKind, nextValue))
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
      <div>
        <h2 className="text-lg font-medium">Discount</h2>
        <p className="mt-1 text-sm text-neutral-600">A percent comes off the whole order. A fixed amount, such as a gift card, takes off that many pesos.</p>
      </div>
      <form onSubmit={add} className="grid gap-3 rounded-2xl border border-neutral-200 p-4">
        <Field label="Discount type" name="discount-name">
          <input id="discount-name" className="input" value={name} onChange={(event) => setName(event.target.value)} />
        </Field>
        <Field label="Discount as" name="discount-kind">
          <select id="discount-kind" className="input" value={kind} onChange={(event) => setKind(event.target.value)}>
            <option value="percent">Percent</option>
            <option value="amount">Fixed amount</option>
          </select>
        </Field>
        <Field label={kind === 'amount' ? 'Amount' : 'Percent'} name="discount-value">
          <input
            id="discount-value"
            className="input"
            type="number"
            min="0"
            max={kind === 'percent' ? '100' : undefined}
            step="0.01"
            value={value}
            onChange={(event) => setValue(event.target.value)}
          />
        </Field>
        <button type="submit" className="btn btn-primary">Add discount</button>
      </form>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <ul className="divide-y divide-neutral-200 border-y border-neutral-200">
        {rows.map((row) => (
          <DiscountRow key={row.id} row={row} onSave={save} onDelete={remove} />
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

function discountBody(name, kind, value) {
  const number = Number(value)
  if (kind === 'amount') return { name: name.trim(), kind, percent: 0, amount: number }
  return { name: name.trim(), kind: 'percent', percent: number, amount: 0 }
}

function discountFields(name, kind, value) {
  if (!name.trim() || name.trim().length < 2) return 'Enter the discount type.'
  if (value === '' || Number.isNaN(Number(value)) || Number(value) < 0) {
    return kind === 'amount' ? 'Enter an amount of 0 or more.' : 'Enter a percent from 0 to 100.'
  }
  if (kind !== 'amount' && Number(value) > 100) return 'Enter a percent from 0 to 100.'
  return ''
}

function discountText(row) {
  if (row.kind === 'amount') return formatPesos(row.amount)
  return `${row.percent}%`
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

function DiscountRow({ row, onSave, onDelete }) {
  const [name, setName] = useState(row.name)
  const [kind, setKind] = useState(row.kind === 'amount' ? 'amount' : 'percent')
  const [value, setValue] = useState(row.kind === 'amount' ? row.amount : row.percent)

  return (
    <li className="grid gap-2 py-4">
      <input className="input" aria-label={`Name for ${row.name}`} value={name} onChange={(event) => setName(event.target.value)} />
      <select className="input" aria-label={`Kind for ${row.name}`} value={kind} onChange={(event) => setKind(event.target.value)}>
        <option value="percent">Percent</option>
        <option value="amount">Fixed amount</option>
      </select>
      <input
        className="input"
        aria-label={`${kind === 'amount' ? 'Amount' : 'Percent'} for ${row.name}`}
        type="number"
        min="0"
        step="0.01"
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
      <p className="text-sm text-neutral-600">{discountText({ kind, percent: value, amount: value })}</p>
      <div className="flex gap-3">
        <button type="button" className="btn btn-outline" onClick={() => onSave(row, name, kind, value)}>Save</button>
        <button type="button" className="text-sm text-red-600" onClick={() => onDelete(row)}>Delete</button>
      </div>
    </li>
  )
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
