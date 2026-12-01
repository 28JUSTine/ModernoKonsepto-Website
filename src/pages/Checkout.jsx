import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import PageHeader from '../components/PageHeader'
import { ErrorMessage, Loading } from '../components/Status'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useApi } from '../hooks/useApi'
import { apiPost } from '../lib/api'
import { cartTotal, lineTotal, pricedItems } from '../lib/cart'
import { formatPesos, percentOf } from '../lib/money'

const ITEM_LIMIT = 20

function todayLabel() {
  return new Date().toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' })
}

function nameParts(name) {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return { first: '', last: '' }
  if (parts.length === 1) return { first: parts[0], last: '' }
  return { first: parts[0], last: parts.slice(1).join(' ') }
}

function cellLabel(text, required) {
  return (
    <div className="bg-brand-500 px-2 py-1 text-xs font-medium">
      {text} {required && <span className="text-red-700">Required</span>}
      {!required && <span className="font-normal text-neutral-800">Optional</span>}
    </div>
  )
}

function sheetInput(props) {
  return <input {...props} className="w-full bg-white px-2 py-2 text-sm outline-none focus:bg-brand-50" />
}

export default function Checkout() {
  const { user, loading } = useAuth()
  const { items, setQuantity, removeItem, clear } = useCart()
  const buyer = user?.role === 'buyer'
  const products = useApi('/api/products')
  const payments = useApi(buyer ? '/api/payment-modes' : null)
  const deliveries = useApi(buyer ? '/api/delivery-modes' : null)
  const fees = useApi(buyer ? '/api/delivery-fees' : null)
  const assistanceFees = useApi(buyer ? '/api/assistance-fees' : null)
  const discounts = useApi(buyer ? '/api/discount-types' : null)
  const pages = useApi(buyer ? '/api/page-names' : null)
  const navigate = useNavigate()

  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [middleInitial, setMiddleInitial] = useState('')
  const [contact1, setContact1] = useState('')
  const [contact2, setContact2] = useState('')
  const [address, setAddress] = useState('')
  const [city, setCity] = useState('')
  const [province, setProvince] = useState('')
  const [pageId, setPageId] = useState('')
  const [deliveryId, setDeliveryId] = useState('')
  const [municipality, setMunicipality] = useState('')
  const [assistanceId, setAssistanceId] = useState('')
  const [discountId, setDiscountId] = useState('')
  const [paymentId, setPaymentId] = useState('')
  const [deliveryDate, setDeliveryDate] = useState('')
  const [notes, setNotes] = useState('')
  const [alternates, setAlternates] = useState({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const lines = pricedItems(items, products.data)
  const goods = cartTotal(lines)
  const selectedFee = (fees.data ?? []).find((row) => row.municipality === municipality)
  const deliveryFee = selectedFee ? Number(selectedFee.fee) : 0
  const selectedAssistance = (assistanceFees.data ?? []).find((row) => String(row.id) === assistanceId)
  const assistanceFee = selectedAssistance ? Number(selectedAssistance.fee) : 0
  const selectedDiscount = (discounts.data ?? []).find((row) => String(row.id) === discountId)
  const chargeTotal = goods + deliveryFee + assistanceFee
  const discountAmount = selectedDiscount ? percentOf(chargeTotal, selectedDiscount.percent) : 0
  const netTotal = Math.round((chargeTotal - discountAmount) * 100) / 100
  const selectedPayment = (payments.data ?? []).find((row) => String(row.id) === paymentId)

  useEffect(() => {
    if (!buyer) return
    const parts = nameParts(user.name)
    setFirstName((current) => current || parts.first)
    setLastName((current) => current || parts.last)
    setContact1((current) => current || user.phone || '')
  }, [buyer, user])

  function changeQuantity(slug, value) {
    const quantity = Number.parseInt(value, 10)
    if (!Number.isInteger(quantity) || quantity < 1) return
    setQuantity(slug, quantity)
  }

  function chooseAlternate(slug, value) {
    setAlternates((current) => ({ ...current, [slug]: value }))
  }

  async function confirmOrder(event) {
    event.preventDefault()
    if (!buyer) return
    setFormError('')
    if (lines.length === 0) {
      setFormError('Add at least one material before confirming.')
      return
    }
    if (lines.length > ITEM_LIMIT) {
      setFormError('A sales order can list up to 20 materials.')
      return
    }
    if (!firstName.trim() || !lastName.trim()) {
      setFormError('Enter the first name and last name.')
      return
    }
    if (!contact1.trim()) {
      setFormError('Enter contact number 1.')
      return
    }
    if (!address.trim() || !city.trim()) {
      setFormError('Enter the address and city.')
      return
    }
    if (!deliveryId) {
      setFormError('Choose a delivery mode.')
      return
    }
    if (!paymentId) {
      setFormError('Choose a payment method.')
      return
    }
    if (!deliveryDate) {
      setFormError('Enter the delivery date.')
      return
    }

    setSaving(true)
    try {
      await apiPost('/api/orders', {
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        middle_initial: middleInitial.trim(),
        contact_number: contact1.trim(),
        contact_number_2: contact2.trim(),
        address: address.trim(),
        city: city.trim(),
        province: province.trim(),
        page_name_id: pageId ? Number(pageId) : null,
        delivery_mode_id: Number(deliveryId),
        municipality,
        payment_mode_id: Number(paymentId),
        delivery_date: deliveryDate,
        needs_assistance: Boolean(assistanceId),
        assistance_fee_id: assistanceId ? Number(assistanceId) : null,
        discount_type_id: discountId ? Number(discountId) : null,
        notes: notes.trim(),
        items: lines.map((item) => ({
          material_slug: item.slug,
          quantity: item.quantity,
          alternate_slug: alternates[item.slug] || '',
        })),
      })
      clear()
      navigate('/orders')
    } catch (err) {
      setFormError(err.message || 'The order could not be saved.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <PageHeader
        title="Sales order"
        description="These are the materials from the cart. You can still change the quantity or remove a line before confirming."
        crumbs={!loading && user?.role !== 'admin' ? [{ label: 'Cart', to: '/cart' }, { label: 'Sales order' }] : [{ label: 'Sales order' }]}
      />
      <section className="container-page py-10">
        {loading && <Loading />}

        {!loading && !user && (
          <p className="mb-6 text-sm leading-relaxed text-neutral-700">
            <Link to="/login" state={{ from: '/checkout' }} className="font-medium underline decoration-brand-500 decoration-2 underline-offset-4">Log in</Link>
            {' or '}
            <Link to="/signup" state={{ from: '/checkout' }} className="font-medium underline decoration-brand-500 decoration-2 underline-offset-4">sign up</Link>
            {' to confirm this order. You can still change the materials below.'}
          </p>
        )}

        {!loading && user?.role === 'admin' && (
          <p className="mb-6 text-sm text-neutral-700">Admins record a sale from the admin sales order form. This page confirms an order for a buyer account.</p>
        )}

        <form onSubmit={confirmOrder} className="grid gap-8">
          {buyer && (
            <>
              <p className="text-sm text-neutral-600">Date: {todayLabel()}</p>
              <ClientInfo
                firstName={firstName}
                lastName={lastName}
                middleInitial={middleInitial}
                contact1={contact1}
                contact2={contact2}
                address={address}
                city={city}
                province={province}
                onFirstName={setFirstName}
                onLastName={setLastName}
                onMiddleInitial={setMiddleInitial}
                onContact1={setContact1}
                onContact2={setContact2}
                onAddress={setAddress}
                onCity={setCity}
                onProvince={setProvince}
              />
              <DeliveryAndPayment
                deliveries={deliveries}
                fees={fees}
                pages={pages}
                payments={payments}
                deliveryId={deliveryId}
                municipality={municipality}
                deliveryFee={deliveryFee}
                assistanceFees={assistanceFees}
                discounts={discounts}
                assistanceId={assistanceId}
                discountId={discountId}
                assistanceFee={assistanceFee}
                discountAmount={discountAmount}
                pageId={pageId}
                paymentId={paymentId}
                deliveryDate={deliveryDate}
                selectedPayment={selectedPayment}
                onDelivery={setDeliveryId}
                onMunicipality={setMunicipality}
                onAssistance={setAssistanceId}
                onDiscount={setDiscountId}
                onPage={setPageId}
                onPayment={setPaymentId}
                onDeliveryDate={setDeliveryDate}
              />
            </>
          )}

          <MaterialList
            lines={lines}
            products={products.data ?? []}
            alternates={alternates}
            onQuantity={changeQuantity}
            onAlternate={chooseAlternate}
            onRemove={removeItem}
          />

          {buyer && lines.length > 0 && (
            <FeeBox
              deliveryFee={deliveryFee}
              assistanceFee={assistanceFee}
              discountAmount={discountAmount}
              discountLabel={selectedDiscount ? `${selectedDiscount.name} ${selectedDiscount.percent}%` : 'Discount'}
              netTotal={netTotal}
            />
          )}

          {buyer && (
            <label className="grid max-w-3xl gap-1 text-sm">
              <span className="font-medium">Add Notes</span>
              <textarea className="input min-h-24" maxLength={2000} value={notes} onChange={(event) => setNotes(event.target.value)} />
            </label>
          )}

          {formError && <p className="text-sm text-red-600">{formError}</p>}

          {buyer && (
            <button type="submit" className="btn btn-primary w-fit" disabled={saving || lines.length === 0 || lines.length > ITEM_LIMIT}>
              {saving ? 'Confirming…' : 'Confirm Order'}
            </button>
          )}
        </form>
      </section>
    </>
  )
}

function ClientInfo(props) {
  return (
    <div>
      <p className="text-sm font-medium">Client info</p>
      <div className="mt-2 overflow-hidden border border-neutral-300">
        <div className="grid md:grid-cols-5">
          <div className="border-b border-neutral-300 md:border-r">
            {cellLabel('First name', true)}
            {sheetInput({ id: 'first-name', value: props.firstName, onChange: (event) => props.onFirstName(event.target.value) })}
          </div>
          <div className="border-b border-neutral-300 md:border-r">
            {cellLabel('Last name', true)}
            {sheetInput({ id: 'last-name', value: props.lastName, onChange: (event) => props.onLastName(event.target.value) })}
          </div>
          <div className="border-b border-neutral-300 md:border-r">
            {cellLabel('M.I.', false)}
            {sheetInput({ id: 'middle-initial', value: props.middleInitial, maxLength: 10, onChange: (event) => props.onMiddleInitial(event.target.value) })}
          </div>
          <div className="border-b border-neutral-300 md:border-r">
            {cellLabel('Contact # 1', true)}
            {sheetInput({ id: 'contact-1', value: props.contact1, onChange: (event) => props.onContact1(event.target.value) })}
          </div>
          <div className="border-b border-neutral-300">
            {cellLabel('Contact # 2', false)}
            {sheetInput({ id: 'contact-2', value: props.contact2, onChange: (event) => props.onContact2(event.target.value) })}
          </div>
        </div>
        <div className="grid md:grid-cols-3">
          <div className="md:border-r md:border-neutral-300">
            {cellLabel('Address', true)}
            {sheetInput({ id: 'address', value: props.address, onChange: (event) => props.onAddress(event.target.value) })}
          </div>
          <div className="md:border-r md:border-neutral-300">
            {cellLabel('City', true)}
            {sheetInput({ id: 'city', value: props.city, onChange: (event) => props.onCity(event.target.value) })}
          </div>
          <div>
            {cellLabel('Provincial', false)}
            {sheetInput({ id: 'province', value: props.province, onChange: (event) => props.onProvince(event.target.value) })}
          </div>
        </div>
      </div>
    </div>
  )
}

function DeliveryAndPayment(props) {
  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div>
        <p className="text-sm font-medium">Delivery info</p>
        <div className="mt-2 grid gap-4 border border-neutral-300 p-3">
          <label className="grid gap-1 text-sm" htmlFor="delivery-mode">
            <span className="bg-brand-500 px-2 py-1 font-medium">Delivery mode</span>
            <ChoiceSelect
              id="delivery-mode"
              value={props.deliveryId}
              onChange={props.onDelivery}
              loading={props.deliveries.loading}
              error={props.deliveries.error}
              placeholder="Select a delivery mode"
              options={(props.deliveries.data ?? []).map((row) => ({ id: row.id, label: row.name }))}
            />
          </label>
          <label className="grid gap-1 text-sm" htmlFor="municipality">
            <span className="bg-brand-500 px-2 py-1 font-medium">Municipality</span>
            <ChoiceSelect
              id="municipality"
              value={props.municipality}
              onChange={props.onMunicipality}
              loading={props.fees.loading}
              error={props.fees.error}
              placeholder="No municipality"
              options={(props.fees.data ?? []).map((row) => ({ id: row.municipality, label: row.municipality }))}
            />
            <span className="text-neutral-600">
              Estimated delivery: {props.municipality ? formatPesos(props.deliveryFee) : formatPesos(0)}
            </span>
          </label>
          <label className="grid gap-1 text-sm" htmlFor="assistance-fee">
            <span className="bg-brand-500 px-2 py-1 font-medium">Assistance fee</span>
            <ChoiceSelect
              id="assistance-fee"
              value={props.assistanceId}
              onChange={props.onAssistance}
              loading={props.assistanceFees.loading}
              error={props.assistanceFees.error}
              placeholder="No assistance"
              options={(props.assistanceFees.data ?? []).map((row) => ({
                id: row.id,
                label: `${row.name} — ${formatPesos(row.fee)}`,
              }))}
            />
          </label>
          <label className="grid gap-1 text-sm" htmlFor="discount-type">
            <span className="bg-brand-500 px-2 py-1 font-medium">Discount</span>
            <ChoiceSelect
              id="discount-type"
              value={props.discountId}
              onChange={props.onDiscount}
              loading={props.discounts.loading}
              error={props.discounts.error}
              placeholder="No discount"
              options={(props.discounts.data ?? []).map((row) => ({
                id: row.id,
                label: `${row.name} — ${row.percent}%`,
              }))}
            />
            {props.discountId && (
              <span className="text-neutral-600">Discount: {formatPesos(props.discountAmount)}</span>
            )}
          </label>
        </div>
      </div>

      <div>
        <p className="text-sm font-medium">Payment mode</p>
        <div className="mt-2 grid gap-4 border border-neutral-300 p-3">
          <label className="grid gap-1 text-sm" htmlFor="page">
            <span className="bg-brand-500 px-2 py-1 font-medium">Page</span>
            <ChoiceSelect
              id="page"
              value={props.pageId}
              onChange={props.onPage}
              loading={props.pages.loading}
              error={props.pages.error}
              placeholder="Select a page"
              options={(props.pages.data ?? []).map((row) => ({ id: row.id, label: row.name }))}
            />
          </label>
          <label className="grid gap-1 text-sm" htmlFor="payment-mode">
            <span className="bg-brand-500 px-2 py-1 font-medium">Payment</span>
            <ChoiceSelect
              id="payment-mode"
              value={props.paymentId}
              onChange={props.onPayment}
              loading={props.payments.loading}
              error={props.payments.error}
              placeholder="Select a payment method"
              options={(props.payments.data ?? []).map((row) => ({ id: row.id, label: row.name }))}
            />
            {props.selectedPayment && <span className="leading-relaxed text-neutral-600">{props.selectedPayment.details}</span>}
          </label>
          <label className="grid gap-1 text-sm" htmlFor="delivery-date">
            <span className="bg-brand-500 px-2 py-1 font-medium">Delivery date <span className="text-red-700">Required</span></span>
            <input
              id="delivery-date"
              type="date"
              className="input"
              value={props.deliveryDate}
              onChange={(event) => props.onDeliveryDate(event.target.value)}
            />
          </label>
        </div>
      </div>
    </div>
  )
}

function ChoiceSelect({ id, value, onChange, loading, error, placeholder, options }) {
  if (loading) return <p className="text-sm text-neutral-600">Loading…</p>
  if (error) return <ErrorMessage error={error} />
  return (
    <select id={id} className="input" value={value} onChange={(event) => onChange(event.target.value)}>
      <option value="">{placeholder}</option>
      {options.map((option) => (
        <option key={option.id} value={option.id}>{option.label}</option>
      ))}
    </select>
  )
}

function MaterialList({ lines, products, alternates, onQuantity, onAlternate, onRemove }) {
  return (
    <div>
      <p className="text-sm font-medium">Material list</p>
      {lines.length === 0 && (
        <p className="mt-3 text-neutral-600">Your cart is empty. Open a product and add it to the cart.</p>
      )}
      {lines.length > 0 && (
        <div className="mt-2 overflow-x-auto border border-neutral-300">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="bg-brand-500">
                <th className="px-2 py-2 font-medium">Items</th>
                <th className="px-2 py-2 font-medium">Material code (1st choice)</th>
                <th className="px-2 py-2 font-medium">Material code (2nd choice)</th>
                <th className="px-2 py-2 font-medium">Quantity</th>
                <th className="px-2 py-2 font-medium">Retail price</th>
                <th className="px-2 py-2 font-medium">Sub total</th>
                <th className="px-2 py-2 font-medium" />
              </tr>
            </thead>
            <tbody>
              {lines.map((item, index) => (
                <tr key={item.slug} className="border-t border-neutral-200">
                  <td className="px-2 py-2">{index + 1}</td>
                  <td className="px-2 py-2">{item.name}</td>
                  <td className="px-2 py-2">
                    <select
                      className="input"
                      aria-label={`Second choice for ${item.name}`}
                      value={alternates[item.slug] || ''}
                      onChange={(event) => onAlternate(item.slug, event.target.value)}
                    >
                      <option value="">None</option>
                      {products.filter((product) => product.slug !== item.slug).map((product) => (
                        <option key={product.slug} value={product.slug}>{product.name}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-2 py-2">
                    <input
                      className="input w-24"
                      type="number"
                      min="1"
                      step="1"
                      inputMode="numeric"
                      aria-label={`Quantity for ${item.name}`}
                      value={item.quantity}
                      onChange={(event) => onQuantity(item.slug, event.target.value)}
                    />
                  </td>
                  <td className="px-2 py-2">{formatPesos(item.unitPrice)}</td>
                  <td className="px-2 py-2">{formatPesos(lineTotal(item.quantity, item.unitPrice))}</td>
                  <td className="px-2 py-2">
                    <button type="button" className="text-sm underline" onClick={() => onRemove(item.slug)}>Remove</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="bg-green-700 px-2 py-1 text-xs font-medium text-white">Up to {ITEM_LIMIT} items</p>
        </div>
      )}
      {lines.length > ITEM_LIMIT && (
        <p className="mt-2 text-sm text-red-600">Remove items until the list is {ITEM_LIMIT} or fewer.</p>
      )}
    </div>
  )
}

function FeeBox({ deliveryFee, assistanceFee, discountAmount, discountLabel, netTotal }) {
  return (
    <div className="ml-auto w-full max-w-sm border border-neutral-300 text-sm">
      <p className="border-b border-neutral-300 px-3 py-2 font-medium">Fees</p>
      <FeeRow label="Delivery fee" value={formatPesos(deliveryFee)} />
      <FeeRow label="Assistance fee" value={formatPesos(assistanceFee)} />
      <FeeRow label={discountLabel} value={formatPesos(discountAmount)} />
      <div className="grid grid-cols-2 bg-brand-500">
        <p className="px-3 py-2 font-medium">Net total</p>
        <p className="px-3 py-2 text-right font-medium">{formatPesos(netTotal)}</p>
      </div>
    </div>
  )
}

function FeeRow({ label, value }) {
  return (
    <div className="grid grid-cols-2 border-b border-neutral-300">
      <p className="bg-brand-500 px-3 py-2 font-medium">{label}</p>
      <p className="px-3 py-2 text-right">{value}</p>
    </div>
  )
}
