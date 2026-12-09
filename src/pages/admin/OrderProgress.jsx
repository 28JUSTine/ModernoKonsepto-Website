import { useEffect, useRef, useState } from 'react'
import MaterialPicker from '../../components/MaterialPicker'
import { useApi } from '../../hooks/useApi'
import { apiPatch, apiPost } from '../../lib/api'

function blankLine() {
  return { material_id: '', quantity: '1' }
}

function linesFrom(order) {
  const source = order.working?.items?.length ? order.working.items : order.items
  return source.map((item) => ({
    material_id: String(item.material_id),
    quantity: String(item.quantity),
  }))
}

function placeFrom(order) {
  const working = order.working || {}
  return {
    address: working.address ?? order.address ?? '',
    city: working.city ?? order.city ?? '',
    municipality: working.municipality ?? order.municipality ?? '',
    delivery_mode_id: String(working.delivery_mode_id ?? order.delivery_mode?.id ?? ''),
    payment_mode_id: String(working.payment_mode_id ?? order.payment_mode?.id ?? ''),
  }
}

function when(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString('en-PH', { timeZone: 'Asia/Manila' })
}

export default function OrderProgress({ order, orderId, onSaved, canEdit, canPay, returnFocus }) {
  const lookups = useApi('/api/admin/order-form')
  const closed = Boolean(order.closed)
  const [status, setStatus] = useState(order.fulfillment_status || 'ongoing')
  const [statusError, setStatusError] = useState('')
  const [returnOpen, setReturnOpen] = useState(false)
  const [returnLines, setReturnLines] = useState(() => linesFrom(order))
  const [returnNote, setReturnNote] = useState('')
  const [returnError, setReturnError] = useState('')
  const [updateOpen, setUpdateOpen] = useState(false)
  const [updateLines, setUpdateLines] = useState(() => linesFrom(order))
  const [place, setPlace] = useState(() => placeFrom(order))
  const [updateNote, setUpdateNote] = useState('')
  const [updateError, setUpdateError] = useState('')
  const [updateAmount, setUpdateAmount] = useState('')
  const [paymentError, setPaymentError] = useState('')
  const [saving, setSaving] = useState(false)
  const orderRef = useRef(order)
  orderRef.current = order

  useEffect(() => {
    setStatus(order.fulfillment_status || 'ongoing')
    setReturnLines(linesFrom(order))
    setUpdateLines(linesFrom(order))
    setPlace(placeFrom(order))
  }, [order])

  useEffect(() => {
    if (!returnFocus) return
    setReturnOpen(true)
    setReturnLines(linesFrom(orderRef.current))
  }, [returnFocus])

  async function saveStatus(next) {
    setStatus(next)
    setStatusError('')
    setSaving(true)
    try {
      await apiPatch(`/api/admin/orders/${orderId}/fulfillment`, { fulfillment_status: next })
      onSaved()
    } catch (err) {
      setStatus(order.fulfillment_status || 'ongoing')
      setStatusError(err.message || 'The status could not be saved.')
    } finally {
      setSaving(false)
    }
  }

  function changeLine(lines, setLines, index, field, value) {
    setLines(lines.map((line, lineIndex) => (lineIndex === index ? { ...line, [field]: value } : line)))
  }

  async function saveRevision(kind, lines, note, fields) {
    const items = lines
      .filter((line) => line.material_id)
      .map((line) => ({ material_id: Number(line.material_id), quantity: Number(line.quantity) }))
    if (items.length === 0 || items.some((line) => !line.quantity || line.quantity < 1)) {
      return 'Choose a material and a quantity of 1 or more.'
    }
    await apiPost(`/api/admin/orders/${orderId}/revision`, {
      kind,
      note,
      items,
      address: fields?.address ?? null,
      city: fields?.city ?? null,
      municipality: fields?.municipality ?? null,
      delivery_mode_id: fields?.delivery_mode_id ? Number(fields.delivery_mode_id) : null,
      payment_mode_id: fields?.payment_mode_id ? Number(fields.payment_mode_id) : null,
    })
    onSaved()
    return ''
  }

  async function saveReturn(event) {
    event.preventDefault()
    setReturnError('')
    setSaving(true)
    try {
      const message = await saveRevision('return', returnLines, returnNote, null)
      if (message) setReturnError(message)
      else {
        setReturnNote('')
        setReturnOpen(false)
      }
    } catch (err) {
      setReturnError(err.message || 'The return could not be saved.')
    } finally {
      setSaving(false)
    }
  }

  async function saveUpdate(event) {
    event.preventDefault()
    setUpdateError('')
    setSaving(true)
    try {
      const message = await saveRevision('update', updateLines, updateNote, place)
      if (message) setUpdateError(message)
      else {
        setUpdateNote('')
        setUpdateOpen(false)
      }
    } catch (err) {
      setUpdateError(err.message || 'The update could not be saved.')
    } finally {
      setSaving(false)
    }
  }

  async function savePayment(event) {
    event.preventDefault()
    const typed = updateAmount.trim()
    const amount = Number(typed)
    if (!typed || Number.isNaN(amount) || amount <= 0) {
      setPaymentError('Enter the amount received.')
      return
    }
    if (amount > Number(order.balance)) {
      setPaymentError('The update cannot be more than the balance left.')
      return
    }
    setPaymentError('')
    setSaving(true)
    try {
      await apiPost(`/api/admin/orders/${orderId}/payment-update`, { amount })
      setUpdateAmount('')
      onSaved()
    } catch (err) {
      setPaymentError(err.message || 'The payment update could not be saved.')
    } finally {
      setSaving(false)
    }
  }

  const materials = lookups.data?.materials || []
  const history = order.history || []

  return (
    <div className="grid gap-6">
      <section className="rounded-2xl border border-neutral-200 p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <label className="grid gap-2 text-sm">
            <span className="font-medium">Status</span>
            <select
              className="input"
              value={status}
              disabled={closed || saving || !canEdit}
              onChange={(event) => saveStatus(event.target.value)}
            >
              <option value="ongoing">Ongoing</option>
              <option value="complete">Complete</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </label>
          {canEdit && !closed && (
            <button type="button" className="btn btn-outline" disabled={saving} onClick={() => saveStatus('cancelled')}>
              Cancel order
            </button>
          )}
        </div>
        {closed && <p className="mt-3 text-sm">This DR is closed.</p>}
        {statusError && <p className="mt-3 text-sm text-red-600">{statusError}</p>}
      </section>

      {canEdit && returnOpen && !closed && (
        <form onSubmit={saveReturn} className="grid gap-3 rounded-2xl border border-neutral-200 p-5">
          <h3 className="text-lg font-medium">Return / exchange</h3>
          <p className="text-sm text-neutral-600">The original order stays as it was saved. Change the quantity, add a material, or write a note.</p>
          {returnLines.map((line, index) => (
            <div key={`return-${index}`} className="grid gap-3 sm:grid-cols-[1fr_6rem_auto]">
              <MaterialPicker
                materials={materials}
                value={line.material_id}
                lineNumber={index + 1}
                onChange={(value) => changeLine(returnLines, setReturnLines, index, 'material_id', value)}
              />
              <input
                className="input"
                type="text"
                inputMode="numeric"
                aria-label="Quantity"
                value={line.quantity}
                onChange={(event) => changeLine(returnLines, setReturnLines, index, 'quantity', event.target.value)}
              />
              <button
                type="button"
                className="text-sm text-red-600"
                onClick={() => setReturnLines(returnLines.filter((_, lineIndex) => lineIndex !== index))}
              >
                Remove
              </button>
            </div>
          ))}
          <button type="button" className="btn btn-outline w-fit" onClick={() => setReturnLines([...returnLines, blankLine()])}>
            Add material
          </button>
          <label className="grid gap-2 text-sm">
            <span className="font-medium">Notes</span>
            <textarea className="input min-h-16" value={returnNote} onChange={(event) => setReturnNote(event.target.value)} />
          </label>
          {returnError && <p className="text-sm text-red-600">{returnError}</p>}
          <button type="submit" className="btn btn-primary w-fit" disabled={saving}>Save return</button>
        </form>
      )}

      {canEdit && (
        <section className="rounded-2xl border border-neutral-200 p-5">
          <button type="button" className="btn btn-outline" disabled={closed} onClick={() => setUpdateOpen((open) => !open)}>
            Update order
          </button>
          {updateOpen && !closed && (
            <form onSubmit={saveUpdate} className="mt-4 grid gap-3">
              <p className="text-sm text-neutral-600">This saves a new version of the materials, location, delivery, and payment method. The first saved order is not changed.</p>
              {updateLines.map((line, index) => (
                <div key={`update-${index}`} className="grid gap-3 sm:grid-cols-[1fr_6rem_auto]">
                  <MaterialPicker
                    materials={materials}
                    value={line.material_id}
                    lineNumber={index + 1}
                    onChange={(value) => changeLine(updateLines, setUpdateLines, index, 'material_id', value)}
                  />
                  <input
                    className="input"
                    type="text"
                    inputMode="numeric"
                    aria-label="Quantity"
                    value={line.quantity}
                    onChange={(event) => changeLine(updateLines, setUpdateLines, index, 'quantity', event.target.value)}
                  />
                  <button
                    type="button"
                    className="text-sm text-red-600"
                    onClick={() => setUpdateLines(updateLines.filter((_, lineIndex) => lineIndex !== index))}
                  >
                    Remove
                  </button>
                </div>
              ))}
              <button type="button" className="btn btn-outline w-fit" onClick={() => setUpdateLines([...updateLines, blankLine()])}>
                Add material
              </button>
              <div className="grid gap-3 sm:grid-cols-2">
                <input className="input" placeholder="Address" value={place.address} onChange={(event) => setPlace({ ...place, address: event.target.value })} />
                <input className="input" placeholder="City" value={place.city} onChange={(event) => setPlace({ ...place, city: event.target.value })} />
                <input className="input" placeholder="Municipality" value={place.municipality} onChange={(event) => setPlace({ ...place, municipality: event.target.value })} />
                <select className="input" value={place.delivery_mode_id} onChange={(event) => setPlace({ ...place, delivery_mode_id: event.target.value })}>
                  <option value="">Delivery</option>
                  {(lookups.data?.deliveries || []).map((row) => (
                    <option key={row.id} value={row.id}>{row.name}</option>
                  ))}
                </select>
                <select className="input" value={place.payment_mode_id} onChange={(event) => setPlace({ ...place, payment_mode_id: event.target.value })}>
                  <option value="">Payment method</option>
                  {(lookups.data?.payments || []).map((row) => (
                    <option key={row.id} value={row.id}>{row.name}</option>
                  ))}
                </select>
              </div>
              <textarea className="input min-h-16" placeholder="Notes" value={updateNote} onChange={(event) => setUpdateNote(event.target.value)} />
              {updateError && <p className="text-sm text-red-600">{updateError}</p>}
              <button type="submit" className="btn btn-primary w-fit" disabled={saving}>Save update</button>
            </form>
          )}

          {!closed && order.payment_status === 'partial' && canPay && (
            <form onSubmit={savePayment} className="mt-6 grid max-w-sm gap-3 text-sm">
              <label htmlFor="payment-update" className="font-medium">Update paid amount</label>
              <input
                id="payment-update"
                className="input"
                type="text"
                inputMode="decimal"
                value={updateAmount}
                onChange={(event) => setUpdateAmount(event.target.value)}
                placeholder="Amount received now"
              />
              <p className="text-neutral-600">This is added to the balance left. The original paid amount stays as it is.</p>
              {paymentError && <p className="text-red-600">{paymentError}</p>}
              <button type="submit" className="btn btn-primary w-fit" disabled={saving}>
                {saving ? 'Saving…' : 'Update payment'}
              </button>
            </form>
          )}
        </section>
      )}

      <section className="rounded-2xl border border-neutral-200 p-5">
        <h3 className="text-lg font-medium">History</h3>
        {history.length === 0 && <p className="mt-2 text-sm text-neutral-600">No changes have been saved yet.</p>}
        <ul className="mt-3 grid gap-3 text-sm">
          {history.map((event) => (
            <li key={event.id}>
              <p className="text-neutral-600">{when(event.created_at)} · {event.actor_name || 'Staff'}</p>
              <p className="whitespace-pre-wrap">{event.summary}</p>
            </li>
          ))}
        </ul>
      </section>

      {canEdit && (
        <p className="text-sm">
          <a className="underline decoration-brand-500 decoration-2 underline-offset-4" href={`/api/admin/orders/${orderId}/updated-order.pdf`}>Print Updated Order</a>
          <span className="mx-2 text-neutral-300">/</span>
          <a className="underline decoration-brand-500 decoration-2 underline-offset-4" href={`/api/admin/orders/${orderId}/history-order.pdf`}>Print History Order</a>
        </p>
      )}
    </div>
  )
}
