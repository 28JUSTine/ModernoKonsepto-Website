import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import Field from '../../components/forms/Field'
import MaterialPicker from '../../components/MaterialPicker'
import PagePicker from '../../components/PagePicker'
import { ErrorMessage, Loading } from '../../components/Status'
import { apiGet, apiPost, apiPut } from '../../lib/api'
import { formatPesos, percentOf } from '../../lib/money'
import { paymentLabel, statusFromBalance } from '../../lib/payment'
import { useAuth } from '../../context/AuthContext'
import { useApi } from '../../hooks/useApi'
import { can } from '../../lib/roles'

function blankLine() {
  return { material_id: '', quantity: '1' }
}

function discountOff(base, row) {
  if (!row) return 0
  const rounded = Math.round(base * 100) / 100
  if (row.kind === 'amount') return Math.min(Number(row.amount) || 0, rounded)
  return percentOf(rounded, row.percent)
}

function discountChoice(row) {
  if (row.kind === 'amount') return `${row.name} — ${formatPesos(row.amount)}`
  return `${row.name} — ${row.percent}%`
}

function wholeQuantity(value) {
  const quantity = Number.parseInt(value, 10)
  if (!Number.isInteger(quantity) || quantity < 1) return null
  return quantity
}

export default function OrderForm({ kind = 'order' }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [documentKind, setDocumentKind] = useState(kind)
  const quotation = documentKind === 'quotation'
  const canChange = quotation
    ? can(user, 'quotations.create') || can(user, 'quotations.update')
    : can(user, 'orders.create') || can(user, 'orders.update')
  const readOnly = !canChange
  const lookups = useApi('/api/admin/order-form')

  const [buyerAccount, setBuyerAccount] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [contactNumber, setContactNumber] = useState('')
  const [address, setAddress] = useState('')
  const [city, setCity] = useState('')
  const [pageId, setPageId] = useState('')
  const [paymentId, setPaymentId] = useState('')
  const [deliveryId, setDeliveryId] = useState('')
  const [municipality, setMunicipality] = useState('')
  const [adminNotes, setAdminNotes] = useState('')
  const [assistanceId, setAssistanceId] = useState('')
  const [discountId, setDiscountId] = useState('')
  const [discountScope, setDiscountScope] = useState('order')
  const [manualDiscount, setManualDiscount] = useState('')
  const [balance, setBalance] = useState('')
  const [lines, setLines] = useState([blankLine()])
  const [orderNumber, setOrderNumber] = useState('')
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [loadingOrder, setLoadingOrder] = useState(Boolean(id))

  useEffect(() => {
    if (!id) return
    let ignore = false
    apiGet(`/api/admin/orders/${id}`)
      .then((order) => {
        if (ignore) return
        setOrderNumber(order.order_number)
        setBuyerAccount(order.buyer_account || order.buyer?.email || '')
        setCustomerName(order.customer_name || order.buyer?.name || '')
        setContactNumber(order.contact_number || order.buyer?.phone || '')
        setAddress(order.address || '')
        setCity(order.city || '')
        setPageId(order.page_name_id ? String(order.page_name_id) : '')
        setPaymentId(String(order.payment_mode.id))
        setDeliveryId(order.delivery_mode ? String(order.delivery_mode.id) : '')
        setMunicipality(order.municipality || '')
        setAssistanceId(order.assistance_fee_id ? String(order.assistance_fee_id) : 'none')
        setDocumentKind(order.kind === 'quotation' ? 'quotation' : 'order')
        setDiscountId(order.discount_type_id ? String(order.discount_type_id) : 'none')
        setDiscountScope(order.discount_scope || 'order')
        setManualDiscount(order.manual_discount ? String(order.manual_discount) : '')
        setBalance(order.balance == null ? '' : String(order.balance))
        setAdminNotes(order.admin_notes || '')
        setLines(order.items.map((item) => ({ material_id: String(item.material_id), quantity: String(item.quantity) })))
      })
      .catch((err) => {
        if (!ignore) setFormError(err.message)
      })
      .finally(() => {
        if (!ignore) setLoadingOrder(false)
      })
    return () => {
      ignore = true
    }
  }, [id])

  if (lookups.loading || loadingOrder) return <Loading />
  if (lookups.error) return <ErrorMessage error={lookups.error} />

  const buyers = lookups.data.buyers
  const materials = lookups.data.materials
  const pages = lookups.data.pages
  const payments = lookups.data.payments
  const deliveries = lookups.data.deliveries
  const fees = lookups.data.fees
  const assistanceFees = lookups.data.assistance_fees
  const discounts = lookups.data.discounts

  const selectedFee = fees.find((row) => row.municipality === municipality)
  const goods = lines.reduce((sum, line) => {
    const material = materials.find((row) => String(row.id) === line.material_id)
    const quantity = wholeQuantity(line.quantity)
    if (!material || !quantity) return sum
    return sum + Math.round(quantity * Number(material.selling_price) * 100) / 100
  }, 0)
  const deliveryFee = selectedFee ? Number(selectedFee.fee) : 0
  const selectedAssistance = assistanceFees.find((row) => String(row.id) === assistanceId)
  const assistanceFee = selectedAssistance ? Number(selectedAssistance.fee) : 0
  const selectedDiscount = discounts.find((row) => String(row.id) === discountId)
  const discountBase = discountScope === 'materials'
    ? goods
    : discountScope === 'delivery'
      ? deliveryFee
      : goods + deliveryFee + assistanceFee
  const typedDiscount = Math.max(Number(manualDiscount) || 0, 0)
  const namedDiscount = discountOff(discountBase, selectedDiscount)
  const discountAmount = Math.min(discountBase, namedDiscount + typedDiscount)
  const netTotal = goods + deliveryFee + assistanceFee - discountAmount
  const paymentStatus = statusFromBalance(balance, netTotal)

  function updateLine(index, field, value) {
    setLines((current) => current.map((line, lineIndex) => (lineIndex === index ? { ...line, [field]: value } : line)))
  }

  async function save(event) {
    event.preventDefault()
    if (readOnly) return
    setFormError('')
    if (customerName.trim().length < 2) return setFormError('Enter the customer name.')
    if (contactNumber.trim().length < 7) return setFormError('Enter the contact number.')
    if (city.trim().length < 2) return setFormError('Enter the city.')
    if (address.trim().length < 2) return setFormError('Enter the address.')
    if (buyerAccount.trim().length < 3) return setFormError('Enter the buyer account or email.')
    if (!pageId) return setFormError('Choose the page this sale belongs to.')
    if (!paymentId) return setFormError('Choose a payment method.')
    if (!deliveryId) return setFormError('Choose a delivery mode.')
    if (!municipality) return setFormError('Choose a municipality.')
    if (!assistanceId) return setFormError('Choose an assistance fee.')
    if (!discountId) return setFormError('Choose a discount.')
    if (!discountScope) return setFormError('Choose where the discount applies.')
    if (manualDiscount.trim() && (Number(manualDiscount) < 0 || Number.isNaN(Number(manualDiscount)))) {
      return setFormError('Enter the discount amount as a number.')
    }
    if (balance.trim() && (Number(balance) < 0 || Number.isNaN(Number(balance)))) {
      return setFormError('Enter the balance as a number, or leave it blank.')
    }
    if (!paymentStatus) return setFormError('Enter the balance as a number, or leave it blank.')
    if (lines.some((line) => !line.material_id || !wholeQuantity(line.quantity))) {
      return setFormError('Each line needs a material and a quantity of at least 1.')
    }

    const body = {
      buyer_account: buyerAccount.trim(),
      customer_name: customerName.trim(),
      contact_number: contactNumber.trim(),
      address: address.trim(),
      city: city.trim(),
      page_name_id: Number(pageId),
      payment_mode_id: Number(paymentId),
      delivery_mode_id: Number(deliveryId),
      municipality,
      assistance_fee_id: assistanceId === 'none' ? null : Number(assistanceId),
      discount_type_id: discountId === 'none' ? null : Number(discountId),
      discount_scope: discountScope,
      manual_discount: manualDiscount.trim() ? Number(manualDiscount) : 0,
      balance: balance.trim() === '' ? null : Number(balance),
      admin_notes: adminNotes,
      items: lines.map((line) => ({ material_id: Number(line.material_id), quantity: wholeQuantity(line.quantity) })),
    }

    setSaving(true)
    try {
      const base = quotation ? '/api/admin/quotations' : '/api/admin/orders'
      if (id) await apiPut(`${base}/${id}`, body)
      else await apiPost(base, body)
      navigate(quotation ? '/admin/orders/quotations' : '/admin/orders')
    } catch (err) {
      setFormError(err.message || 'The order could not be saved.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={save} className="grid max-w-3xl gap-5" noValidate>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-medium">
          {id
            ? (orderNumber ? `${quotation ? 'Quote No.' : 'DR No.'} ${orderNumber}` : (quotation ? 'Edit quotation' : 'Edit order'))
            : (quotation ? 'Create quotation' : 'New order')}
        </h2>
        <Link to={quotation ? '/admin/orders/quotations' : '/admin/orders'} className="text-sm underline decoration-brand-500 decoration-2 underline-offset-4">
          {quotation ? 'Back to quotations' : 'Back to orders'}
        </Link>
      </div>

      <Field label="Customer name" name="customer-name" required>
        <input id="customer-name" className="input" value={customerName} onChange={(event) => setCustomerName(event.target.value)} disabled={readOnly} required />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Contact number" name="contact-number" required>
          <input id="contact-number" className="input" value={contactNumber} onChange={(event) => setContactNumber(event.target.value)} disabled={readOnly} required />
        </Field>
        <Field label="City" name="city" required>
          <input id="city" className="input" value={city} onChange={(event) => setCity(event.target.value)} disabled={readOnly} required />
        </Field>
      </div>
      <Field label="Address" name="address" required>
        <input id="address" className="input" value={address} onChange={(event) => setAddress(event.target.value)} disabled={readOnly} required />
      </Field>

      <Field label="Buyer Account/Email" name="buyer-account" required>
        <input
          id="buyer-account"
          className="input"
          list="buyer-accounts"
          value={buyerAccount}
          onChange={(event) => setBuyerAccount(event.target.value)}
          disabled={readOnly}
          required
        />
        <datalist id="buyer-accounts">
          {buyers.map((buyer) => (
            <option key={buyer.id} value={buyer.email}>{buyer.name}</option>
          ))}
        </datalist>
      </Field>

      <Field label="Page" name="page" required>
        <PagePicker id="page" pages={pages ?? []} value={pageId} onChange={setPageId} disabled={readOnly} />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Payment method" name="payment" required>
          <select id="payment" className="input" value={paymentId} onChange={(event) => setPaymentId(event.target.value)} disabled={readOnly} required>
            <option value="">Select a payment method</option>
            {payments.filter((mode) => mode.active).map((mode) => (
              <option key={mode.id} value={mode.id}>{mode.name}</option>
            ))}
          </select>
        </Field>
        <Field label="Delivery" name="delivery" required>
          <select id="delivery" className="input" value={deliveryId} onChange={(event) => setDeliveryId(event.target.value)} disabled={readOnly} required>
            <option value="">Select a delivery mode</option>
            {deliveries.map((mode) => (
              <option key={mode.id} value={mode.id}>{mode.name}</option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="Municipality" name="municipality" required>
        <select id="municipality" className="input" value={municipality} onChange={(event) => setMunicipality(event.target.value)} disabled={readOnly} required>
          <option value="">Select a municipality</option>
          {fees.map((fee) => (
            <option key={fee.id} value={fee.municipality}>{fee.municipality}</option>
          ))}
        </select>
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Assistance fee" name="assistance-fee" required>
          <select id="assistance-fee" className="input" value={assistanceId} onChange={(event) => setAssistanceId(event.target.value)} disabled={readOnly} required>
            <option value="">Select assistance</option>
            <option value="none">No assistance</option>
            {assistanceFees.map((row) => (
              <option key={row.id} value={row.id}>{row.name} — {formatPesos(row.fee)}</option>
            ))}
          </select>
        </Field>
        <Field label="Discount" name="discount" required>
          <select id="discount" className="input" value={discountId} onChange={(event) => setDiscountId(event.target.value)} disabled={readOnly} required>
            <option value="">Select a discount</option>
            <option value="none">No discount</option>
            {discounts.map((row) => (
              <option key={row.id} value={row.id}>{discountChoice(row)}</option>
            ))}
          </select>
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Discount amount" name="manual-discount">
          <input
            id="manual-discount"
            className="input"
            type="number"
            min="0"
            step="0.01"
            value={manualDiscount}
            onChange={(event) => setManualDiscount(event.target.value)}
            disabled={readOnly}
            placeholder="0.00"
          />
        </Field>
        <Field label="Discount applies to" name="discount-scope" required>
          <select id="discount-scope" className="input" value={discountScope} onChange={(event) => setDiscountScope(event.target.value)} disabled={readOnly} required>
            <option value="materials">Materials</option>
            <option value="delivery">Delivery</option>
            <option value="order">Whole order</option>
          </select>
        </Field>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Balance" name="balance">
          <input
            id="balance"
            className="input"
            type="number"
            min="0"
            step="0.01"
            value={balance}
            onChange={(event) => setBalance(event.target.value)}
            disabled={readOnly}
            placeholder="Leave blank when nothing is owed"
          />
        </Field>
        <Field label="Payment status" name="payment-status">
          <input id="payment-status" className="input" value={paymentStatus ? paymentLabel(paymentStatus) : ''} readOnly />
        </Field>
      </div>

      <Field label="Add Notes" name="admin-notes">
        <textarea id="admin-notes" className="input min-h-24" maxLength={2000} value={adminNotes} onChange={(event) => setAdminNotes(event.target.value)} disabled={readOnly} />
      </Field>

      <div className="grid gap-3">
        <p className="text-sm font-medium">Materials</p>
        {lines.map((line, index) => (
          <div key={index} className="grid gap-3 sm:grid-cols-[1fr_120px_auto]">
            <MaterialPicker
              materials={materials}
              value={line.material_id}
              onChange={(materialId) => updateLine(index, 'material_id', materialId)}
              disabled={readOnly}
              lineNumber={index + 1}
            />
            <input
              className="input"
              aria-label={`Quantity ${index + 1}`}
              type="number"
              min="1"
              step="1"
              value={line.quantity}
              onChange={(event) => updateLine(index, 'quantity', event.target.value)}
              disabled={readOnly}
              required
            />
            {lines.length > 1 && !readOnly && (
              <button type="button" className="text-sm underline" onClick={() => setLines((current) => current.filter((_, lineIndex) => lineIndex !== index))}>
                Remove
              </button>
            )}
          </div>
        ))}
        {!readOnly && (
          <button type="button" className="btn btn-outline w-fit" onClick={() => setLines((current) => [...current, blankLine()])}>
            Add material
          </button>
        )}
      </div>

      <div className="rounded-2xl bg-sand p-4 text-sm">
        <p>Goods: {formatPesos(goods)}</p>
        <p className="mt-1">Delivery fee: {formatPesos(deliveryFee)}</p>
        <p className="mt-1">Assistance fee: {formatPesos(assistanceFee)}</p>
        <p className="mt-1">Discount: {formatPesos(discountAmount)}</p>
        <p className="mt-2 text-base font-medium">Net total: {formatPesos(netTotal)}</p>
        <p className="mt-2 text-neutral-600">The fee and the selling prices are copied onto the order when you save.</p>
      </div>

      {formError && <p className="text-sm text-red-600">{formError}</p>}
      {!readOnly && (
        <button type="submit" className="btn btn-primary w-fit" disabled={saving}>
          {saving ? 'Saving…' : 'Save order'}
        </button>
      )}
    </form>
  )
}
