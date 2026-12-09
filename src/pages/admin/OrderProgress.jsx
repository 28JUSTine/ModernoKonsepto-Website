import { useEffect, useState } from 'react'
import MaterialPicker from '../../components/MaterialPicker'
import { useApi } from '../../hooks/useApi'
import { apiPatch, apiPost } from '../../lib/api'
import { formatPesos } from '../../lib/money'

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

function LineEditor({ lines, setLines, materials, addLabel }) {
  function changeLine(index, field, value) {
    setLines(lines.map((line, lineIndex) => (lineIndex === index ? { ...line, [field]: value } : line)))
  }

  return (
    <div className="grid gap-3">
      {lines.map((line, index) => (
        <div key={index} className="grid gap-3 sm:grid-cols-[1fr_6rem_auto]">
          <MaterialPicker
            materials={materials}
            value={line.material_id}
            lineNumber={index + 1}
            onChange={(value) => changeLine(index, 'material_id', value)}
          />
          <input
            className="input"
            type="text"
            inputMode="numeric"
            aria-label="Quantity"
            value={line.quantity}
            onChange={(event) => changeLine(index, 'quantity', event.target.value)}
          />
          <button type="button" className="text-sm text-red-600" onClick={() => setLines(lines.filter((_, lineIndex) => lineIndex !== index))}>
            Remove
          </button>
        </div>
      ))}
      {addLabel && (
        <button type="button" className="btn btn-outline w-fit" onClick={() => setLines([...lines, blankLine()])}>
          {addLabel}
        </button>
      )}
    </div>
  )
}

async function postRevision(orderId, kind, lines, note, fields) {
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
  return ''
}

export function OrderStatus({ order, orderId, onSaved, canEdit }) {
  const closed = Boolean(order.closed)
  const [status, setStatus] = useState(order.fulfillment_status || 'ongoing')
  const [error, setError] = useState('')

  useEffect(() => {
    setStatus(order.fulfillment_status || 'ongoing')
  }, [order])

  async function save(next) {
    setStatus(next)
    setError('')
    try {
      await apiPatch(`/api/admin/orders/${orderId}/fulfillment`, { fulfillment_status: next })
      onSaved()
    } catch (err) {
      setStatus(order.fulfillment_status || 'ongoing')
      setError(err.message || 'The status could not be saved.')
    }
  }

  return (
    <label className="grid w-40 gap-1 text-sm">
      <span className="sr-only">Status</span>
      {status === 'cancelled' ? (
        <p className="input">Cancelled</p>
      ) : (
        <select className="input" value={status} disabled={!canEdit} onChange={(event) => save(event.target.value)}>
          <option value="ongoing">Ongoing</option>
          <option value="complete">Complete</option>
        </select>
      )}
      {closed && <span className="text-neutral-600">This DR is closed.</span>}
      {error && <span className="text-red-600">{error}</span>}
    </label>
  )
}

function splitReturn(order) {
  const source = order.working?.items?.length ? order.working.items : order.items
  const baseline = order.update_revision?.items?.length ? order.update_revision.items : order.items
  const baselineIds = new Set((baseline || []).map((item) => String(item.material_id)))
  const returned = []
  const exchange = []
  for (const item of source) {
    const line = { material_id: String(item.material_id), quantity: String(item.quantity) }
    if (baselineIds.has(line.material_id)) returned.push(line)
    else exchange.push(line)
  }
  return { returned, exchange }
}

export function ReturnForm({ order, orderId, onSaved }) {
  const lookups = useApi('/api/admin/order-form')
  const initial = splitReturn(order)
  const [returned, setReturned] = useState(initial.returned)
  const [exchange, setExchange] = useState(initial.exchange)
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const materials = lookups.data?.materials || []

  async function save(event) {
    event.preventDefault()
    setError('')
    const chosen = [...returned, ...exchange].filter((line) => line.material_id)
    const ids = chosen.map((line) => line.material_id)
    if (new Set(ids).size !== ids.length) {
      setError('Each material can be on the return only once.')
      return
    }
    setSaving(true)
    try {
      const message = await postRevision(orderId, 'return', chosen, note, null)
      if (message) setError(message)
      else onSaved()
    } catch (err) {
      setError(err.message || 'The return could not be saved.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={save} className="grid gap-5">
      <div className="grid gap-3">
        <h4 className="font-medium">Return</h4>
        <p className="text-sm text-neutral-600">The original order stays as it was saved. Reduce or raise the quantity here.</p>
        <LineEditor lines={returned} setLines={setReturned} materials={materials} />
      </div>
      <div className="grid gap-3 border-t border-neutral-200 pt-4">
        <h4 className="font-medium">Exchange</h4>
        <p className="text-sm text-neutral-600">Select the material that replaces what was returned. A higher or lower price is quoted on the update and in the history.</p>
        <LineEditor lines={exchange} setLines={setExchange} materials={materials} addLabel="Select material" />
      </div>
      <label className="grid gap-2 text-sm">
        <span className="font-medium">Notes</span>
        <textarea className="input min-h-16" value={note} onChange={(event) => setNote(event.target.value)} />
      </label>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button type="submit" className="btn btn-primary w-fit" disabled={saving}>Save return</button>
    </form>
  )
}

export function UpdateForm({ order, orderId, onSaved, canPay }) {
  const lookups = useApi('/api/admin/order-form')
  const [lines, setLines] = useState(() => linesFrom(order))
  const [place, setPlace] = useState(() => placeFrom(order))
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [updateAmount, setUpdateAmount] = useState('')
  const [paymentError, setPaymentError] = useState('')
  const [saving, setSaving] = useState(false)

  async function save(event) {
    event.preventDefault()
    setError('')
    setSaving(true)
    try {
      const message = await postRevision(orderId, 'update', lines, note, place)
      if (message) setError(message)
      else onSaved()
    } catch (err) {
      setError(err.message || 'The update could not be saved.')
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

  return (
    <div className="grid gap-6">
      <form onSubmit={save} className="grid gap-3">
        <p className="text-sm text-neutral-600">This saves a new version of the materials, location, delivery, and payment method. The first saved order is not changed.</p>
        <LineEditor lines={lines} setLines={setLines} materials={lookups.data?.materials || []} addLabel="Add material" />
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
        <textarea className="input min-h-16" placeholder="Notes" value={note} onChange={(event) => setNote(event.target.value)} />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button type="submit" className="btn btn-primary w-fit" disabled={saving}>Save update</button>
      </form>

      {order.return_revision && returnOwed(order) > 0 && canPay && (
        <div className="border-t border-neutral-200 pt-4">
          <UpdatedPaymentForm orderId={orderId} onSaved={onSaved} path="return-payment" />
        </div>
      )}
      {!order.return_revision && order.update_revision && Number(order.update_bill?.balance) > 0 && canPay && (
        <div className="border-t border-neutral-200 pt-4">
          <UpdatedPaymentForm orderId={orderId} onSaved={onSaved} />
        </div>
      )}
      {!order.return_revision && !order.update_revision && Number(order.balance) > 0 && canPay && (
        <form onSubmit={savePayment} className="grid max-w-sm gap-3 border-t border-neutral-200 pt-4 text-sm">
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
    </div>
  )
}

function returnOwed(order) {
  const bill = order.return_bill
  if (!bill) return 0
  if (bill.buyer_paid) return Number(bill.balance_to_pay)
  return Number(bill.balance)
}

export function UpdatedPaymentForm({ orderId, onSaved, path = 'updated-payment' }) {
  const [amount, setAmount] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function save(event) {
    event.preventDefault()
    const typed = amount.trim()
    const value = Number(typed)
    if (!typed || Number.isNaN(value) || value <= 0) {
      setError('Enter the amount received.')
      return
    }
    setError('')
    setSaving(true)
    try {
      await apiPost(`/api/admin/orders/${orderId}/${path}`, { amount: value })
      onSaved()
    } catch (err) {
      setError(err.message || 'The payment could not be saved.')
      setSaving(false)
    }
  }

  return (
    <form onSubmit={save} className="grid max-w-sm gap-3 text-sm">
      <label htmlFor="updated-payment" className="font-medium">Update paid amount</label>
      <input
        id="updated-payment"
        className="input"
        type="text"
        inputMode="decimal"
        value={amount}
        onChange={(event) => setAmount(event.target.value)}
        placeholder="Amount received now"
      />
      <p className="text-neutral-600">This is added to the balance left. The original paid amount stays as it is.</p>
      {error && <p className="text-red-600">{error}</p>}
      <button type="submit" className="btn btn-primary w-fit" disabled={saving}>
        {saving ? 'Saving…' : 'Update payment'}
      </button>
    </form>
  )
}

export function ReturnRefundForm({ orderId, balanceLeft, onSaved }) {
  const [amount, setAmount] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function save(event) {
    event.preventDefault()
    const typed = amount.trim()
    const value = Number(typed)
    if (!typed || Number.isNaN(value) || value <= 0) {
      setError('Enter the amount returned.')
      return
    }
    setError('')
    setSaving(true)
    try {
      await apiPost(`/api/admin/orders/${orderId}/amount-returned`, { amount: value })
      onSaved()
    } catch (err) {
      setError(err.message || 'The amount returned could not be saved.')
      setSaving(false)
    }
  }

  return (
    <form onSubmit={save} className="grid max-w-sm gap-3 text-sm">
      <p>Balance left to return: {formatPesos(balanceLeft)}</p>
      <label htmlFor="amount-returned" className="font-medium">Amount returned</label>
      <input
        id="amount-returned"
        className="input"
        type="text"
        inputMode="decimal"
        value={amount}
        onChange={(event) => setAmount(event.target.value)}
        placeholder="Amount given back now"
      />
      {error && <p className="text-red-600">{error}</p>}
      <button type="submit" className="btn btn-primary w-fit" disabled={saving}>
        {saving ? 'Saving…' : 'Save'}
      </button>
    </form>
  )
}

export function OrderHistory({ order, canDownload }) {
  const history = order.history || []
  return (
    <section className="rounded-2xl border border-neutral-200 p-5">
      {canDownload && (
        <a className="btn btn-outline mb-3" href={`/api/admin/orders/${order.id}/history-order.pdf`}>Download history</a>
      )}
      <h3 className="text-lg font-medium">History</h3>
      {history.length === 0 && <p className="mt-2 text-sm text-neutral-600">No changes have been saved yet.</p>}
      <ul className="mt-3 grid max-h-[70vh] gap-3 overflow-y-auto text-sm">
        {history.map((event) => (
          <li key={event.id}>
            <p className="text-neutral-600">{when(event.created_at)} · {event.actor_name || 'Staff'}</p>
            <p className="whitespace-pre-wrap">{event.summary}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
