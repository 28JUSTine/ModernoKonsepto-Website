import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import Field from '../../components/forms/Field'
import PagePicker from '../../components/PagePicker'
import { ErrorMessage, Loading } from '../../components/Status'
import { apiGet, apiPost, apiPut } from '../../lib/api'
import { formatPesos, percentOf } from '../../lib/money'
import { useAuth } from '../../context/AuthContext'
import { useApi } from '../../hooks/useApi'
import { canOpen, isSuper } from '../../lib/roles'

function blankLine() {
  return { material_id: '', quantity: '1' }
}

function wholeQuantity(value) {
  const quantity = Number.parseInt(value, 10)
  if (!Number.isInteger(quantity) || quantity < 1) return null
  return quantity
}

export default function OrderForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const readOnly = !isSuper(user) && canOpen(user, 'purchase_order')
  const canSell = isSuper(user) || canOpen(user, 'sales_order')
  const canPurchase = isSuper(user) || canOpen(user, 'purchase_order')
  const buyers = useApi('/api/admin/buyers')
  const materials = useApi('/api/admin/materials')
  const pages = useApi('/api/admin/page-names')
  const payments = useApi('/api/admin/payment-modes')
  const deliveries = useApi('/api/admin/delivery-modes')
  const fees = useApi('/api/admin/delivery-fees')
  const assistanceFees = useApi('/api/admin/assistance-fees')
  const discounts = useApi('/api/admin/discount-types')

  const [buyerId, setBuyerId] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [contactNumber, setContactNumber] = useState('')
  const [address, setAddress] = useState('')
  const [city, setCity] = useState('')
  const [pageId, setPageId] = useState('')
  const [paymentId, setPaymentId] = useState('')
  const [deliveryId, setDeliveryId] = useState('')
  const [municipality, setMunicipality] = useState('')
  const [userNotes, setUserNotes] = useState('')
  const [adminNotes, setAdminNotes] = useState('')
  const [assistanceId, setAssistanceId] = useState('')
  const [discountId, setDiscountId] = useState('')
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
        setBuyerId(order.buyer ? String(order.buyer.id) : '')
        setCustomerName(order.customer_name || order.buyer?.name || '')
        setContactNumber(order.contact_number || order.buyer?.phone || '')
        setAddress(order.address || '')
        setCity(order.city || '')
        setPageId(order.page_name_id ? String(order.page_name_id) : '')
        setPaymentId(String(order.payment_mode.id))
        setDeliveryId(order.delivery_mode ? String(order.delivery_mode.id) : '')
        setMunicipality(order.municipality || '')
        setAssistanceId(order.assistance_fee_id ? String(order.assistance_fee_id) : '')
        setDiscountId(order.discount_type_id ? String(order.discount_type_id) : '')
        setUserNotes(order.notes || '')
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

  const lists = [buyers, materials, pages, payments, deliveries, fees, assistanceFees, discounts]
  if (lists.some((list) => list.loading) || loadingOrder) return <Loading />
  const listError = lists.find((list) => list.error)
  if (listError) return <ErrorMessage error={listError.error} />

  const selectedFee = fees.data.find((row) => row.municipality === municipality)
  const goods = lines.reduce((sum, line) => {
    const material = materials.data.find((row) => String(row.id) === line.material_id)
    const quantity = wholeQuantity(line.quantity)
    if (!material || !quantity) return sum
    return sum + Math.round(quantity * Number(material.selling_price) * 100) / 100
  }, 0)
  const deliveryFee = selectedFee ? Number(selectedFee.fee) : 0
  const selectedAssistance = assistanceFees.data.find((row) => String(row.id) === assistanceId)
  const assistanceFee = selectedAssistance ? Number(selectedAssistance.fee) : 0
  const selectedDiscount = discounts.data.find((row) => String(row.id) === discountId)
  const discountAmount = selectedDiscount ? percentOf(goods + deliveryFee + assistanceFee, selectedDiscount.percent) : 0

  function updateLine(index, field, value) {
    setLines((current) => current.map((line, lineIndex) => (lineIndex === index ? { ...line, [field]: value } : line)))
  }

  async function save(event) {
    event.preventDefault()
    if (readOnly) return
    setFormError('')
    if (customerName.trim().length < 2) return setFormError('Enter the customer name.')
    if (!pageId) return setFormError('Choose the page this sale belongs to.')
    if (!paymentId) return setFormError('Choose a payment method.')
    if (!deliveryId) return setFormError('Choose a delivery mode.')
    if (lines.some((line) => !line.material_id || !wholeQuantity(line.quantity))) {
      return setFormError('Each line needs a material and a quantity of at least 1.')
    }

    const body = {
      buyer_id: buyerId ? Number(buyerId) : null,
      customer_name: customerName.trim(),
      contact_number: contactNumber.trim(),
      address: address.trim(),
      city: city.trim(),
      page_name_id: Number(pageId),
      payment_mode_id: Number(paymentId),
      delivery_mode_id: Number(deliveryId),
      municipality,
      assistance_fee_id: assistanceId ? Number(assistanceId) : null,
      discount_type_id: discountId ? Number(discountId) : null,
      admin_notes: adminNotes,
      items: lines.map((line) => ({ material_id: Number(line.material_id), quantity: wholeQuantity(line.quantity) })),
    }

    setSaving(true)
    try {
      const saved = id ? await apiPut(`/api/admin/orders/${id}`, body) : await apiPost('/api/admin/orders', body)
      navigate(`/admin/orders/${saved.id}`)
    } catch (err) {
      setFormError(err.message || 'The order could not be saved.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={save} className="grid max-w-3xl gap-5" noValidate>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-medium">{id ? (orderNumber ? `DR No. ${orderNumber}` : 'Edit order') : 'New sales order'}</h2>
        <Link to="/admin/orders" className="text-sm underline decoration-brand-500 decoration-2 underline-offset-4">Back to orders</Link>
      </div>

      <Field label="Customer name" name="customer-name" required>
        <input id="customer-name" className="input" value={customerName} onChange={(event) => setCustomerName(event.target.value)} disabled={readOnly} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Contact number" name="contact-number">
          <input id="contact-number" className="input" value={contactNumber} onChange={(event) => setContactNumber(event.target.value)} disabled={readOnly} />
        </Field>
        <Field label="City" name="city">
          <input id="city" className="input" value={city} onChange={(event) => setCity(event.target.value)} disabled={readOnly} />
        </Field>
      </div>
      <Field label="Address" name="address">
        <input id="address" className="input" value={address} onChange={(event) => setAddress(event.target.value)} disabled={readOnly} />
      </Field>

      <Field label="Buyer account" name="buyer">
        <select id="buyer" className="input" value={buyerId} onChange={(event) => setBuyerId(event.target.value)} disabled={readOnly}>
          <option value="">No account</option>
          {buyers.data.map((buyer) => (
            <option key={buyer.id} value={buyer.id}>{buyer.name} — {buyer.email}</option>
          ))}
        </select>
      </Field>

      <Field label="Page" name="page" required>
        <PagePicker id="page" pages={pages.data ?? []} value={pageId} onChange={setPageId} />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Payment method" name="payment" required>
          <select id="payment" className="input" value={paymentId} onChange={(event) => setPaymentId(event.target.value)}>
            <option value="">Select a payment method</option>
            {payments.data.filter((mode) => mode.active).map((mode) => (
              <option key={mode.id} value={mode.id}>{mode.name}</option>
            ))}
          </select>
        </Field>
        <Field label="Delivery" name="delivery" required>
          <select id="delivery" className="input" value={deliveryId} onChange={(event) => setDeliveryId(event.target.value)}>
            <option value="">Select a delivery mode</option>
            {deliveries.data.map((mode) => (
              <option key={mode.id} value={mode.id}>{mode.name}</option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="Municipality" name="municipality">
        <select id="municipality" className="input" value={municipality} onChange={(event) => setMunicipality(event.target.value)}>
          <option value="">No delivery location</option>
          {fees.data.map((fee) => (
            <option key={fee.id} value={fee.municipality}>{fee.municipality}</option>
          ))}
        </select>
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Assistance fee" name="assistance-fee">
          <select id="assistance-fee" className="input" value={assistanceId} onChange={(event) => setAssistanceId(event.target.value)}>
            <option value="">No assistance</option>
            {assistanceFees.data.map((row) => (
              <option key={row.id} value={row.id}>{row.name} — {formatPesos(row.fee)}</option>
            ))}
          </select>
        </Field>
        <Field label="Discount" name="discount">
          <select id="discount" className="input" value={discountId} onChange={(event) => setDiscountId(event.target.value)}>
            <option value="">No discount</option>
            {discounts.data.map((row) => (
              <option key={row.id} value={row.id}>{row.name} — {row.percent}%</option>
            ))}
          </select>
        </Field>
      </div>

      <div>
        <p className="text-sm font-medium">Notes by Buyer</p>
        <p className="mt-1 text-sm text-neutral-700">{userNotes || 'The buyer did not write a note.'}</p>
      </div>
      <Field label="Add Notes" name="admin-notes">
        <textarea id="admin-notes" className="input min-h-24" maxLength={2000} value={adminNotes} onChange={(event) => setAdminNotes(event.target.value)} />
      </Field>

      <div className="grid gap-3">
        <p className="text-sm font-medium">Materials</p>
        {lines.map((line, index) => (
          <div key={index} className="grid gap-3 sm:grid-cols-[1fr_120px_auto]">
            <select
              className="input"
              aria-label={`Material ${index + 1}`}
              value={line.material_id}
              onChange={(event) => updateLine(index, 'material_id', event.target.value)}
            >
              <option value="">Select a material</option>
              {materials.data.map((material) => (
                <option key={material.id} value={material.id}>{material.name}</option>
              ))}
            </select>
            <input
              className="input"
              aria-label={`Quantity ${index + 1}`}
              type="number"
              min="1"
              step="1"
              value={line.quantity}
              onChange={(event) => updateLine(index, 'quantity', event.target.value)}
            />
            {lines.length > 1 && (
              <button type="button" className="text-sm underline" onClick={() => setLines((current) => current.filter((_, lineIndex) => lineIndex !== index))}>
                Remove
              </button>
            )}
          </div>
        ))}
        <button type="button" className="btn btn-outline w-fit" onClick={() => setLines((current) => [...current, blankLine()])}>
          Add material
        </button>
      </div>

      <div className="rounded-2xl bg-sand p-4 text-sm">
        <p>Goods: {formatPesos(goods)}</p>
        <p className="mt-1">Delivery fee: {formatPesos(deliveryFee)}</p>
        <p className="mt-1">Assistance fee: {formatPesos(assistanceFee)}</p>
        <p className="mt-1">Discount: {formatPesos(discountAmount)}</p>
        <p className="mt-2 text-base font-medium">Net total: {formatPesos(goods + deliveryFee + assistanceFee - discountAmount)}</p>
        <p className="mt-2 text-neutral-600">The fee and the selling prices are copied onto the order when you save.</p>
      </div>

      {id && (
        <p className="text-sm">
          {canSell && (
            <>
              <a className="underline decoration-brand-500 decoration-2 underline-offset-4" href={`/api/admin/orders/${id}/sales-order.pdf`}>Sales order</a>
              <span className="mx-2 text-neutral-300">/</span>
              <a className="underline decoration-brand-500 decoration-2 underline-offset-4" href={`/api/admin/orders/${id}/delivery-receipt.pdf`}>Delivery receipt</a>
            </>
          )}
          {canSell && canPurchase && <span className="mx-2 text-neutral-300">/</span>}
          {canPurchase && (
            <a className="underline decoration-brand-500 decoration-2 underline-offset-4" href={`/api/admin/orders/${id}/purchase-order.pdf`}>Purchase order</a>
          )}
        </p>
      )}

      {formError && <p className="text-sm text-red-600">{formError}</p>}
      {!readOnly && (
        <button type="submit" className="btn btn-primary w-fit" disabled={saving}>
          {saving ? 'Saving…' : 'Save order'}
        </button>
      )}
    </form>
  )
}
