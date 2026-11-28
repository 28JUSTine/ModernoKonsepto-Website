import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import CartLines from '../components/CartLines'
import Field from '../components/forms/Field'
import PageHeader from '../components/PageHeader'
import { ErrorMessage, Loading } from '../components/Status'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useApi } from '../hooks/useApi'
import { apiPost } from '../lib/api'
import { cartTotal, pricedItems } from '../lib/cart'
import { formatPesos } from '../lib/money'

function todayLabel() {
  return new Date().toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' })
}

export default function Checkout() {
  const { user, loading } = useAuth()
  const { items, setQuantity, removeItem, clear } = useCart()
  const products = useApi('/api/products')
  const payments = useApi(user?.role === 'buyer' ? '/api/payment-modes' : null)
  const navigate = useNavigate()
  const [customerName, setCustomerName] = useState('')
  const [address, setAddress] = useState('')
  const [paymentId, setPaymentId] = useState('')
  const [notes, setNotes] = useState('')
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const lines = pricedItems(items, products.data)
  const total = cartTotal(lines)
  const selectedPayment = (payments.data ?? []).find((row) => String(row.id) === paymentId)

  useEffect(() => {
    if (user?.name) setCustomerName((current) => current || user.name)
  }, [user])

  function changeQuantity(slug, value) {
    const quantity = Number.parseInt(value, 10)
    if (!Number.isInteger(quantity) || quantity < 1) return
    setQuantity(slug, quantity)
  }

  async function confirmOrder(event) {
    event.preventDefault()
    setFormError('')
    if (lines.length === 0) {
      setFormError('Add at least one material before confirming.')
      return
    }
    if (!customerName.trim()) {
      setFormError('Enter the customer name.')
      return
    }
    if (!address.trim()) {
      setFormError('Enter the address.')
      return
    }
    if (!paymentId) {
      setFormError('Choose a payment method.')
      return
    }

    setSaving(true)
    try {
      await apiPost('/api/orders', {
        customer_name: customerName.trim(),
        address: address.trim(),
        payment_mode_id: Number(paymentId),
        notes: notes.trim(),
        items: lines.map((item) => ({ material_slug: item.slug, quantity: item.quantity })),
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
        description="Check the materials, then confirm the customer, address, and payment."
        crumbs={[{ label: 'Cart', to: '/cart' }, { label: 'Sales order' }]}
      />
      <section className="container-page max-w-3xl py-10">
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

        <h2 className="text-lg font-medium">Materials</h2>
        <div className="mt-3">
          <CartLines items={lines} onQuantity={changeQuantity} onRemove={removeItem} />
        </div>
        {lines.length > 0 && <p className="mt-4 text-lg font-medium">Total: {formatPesos(total)}</p>}

        {user?.role === 'buyer' && (
          <form onSubmit={confirmOrder} className="mt-8 grid gap-5">
            <p className="text-sm text-neutral-600">Date: {todayLabel()}</p>
            <Field label="Customer name" name="customer-name" required>
              <input id="customer-name" className="input" value={customerName} onChange={(event) => setCustomerName(event.target.value)} />
            </Field>
            <Field label="Address" name="address" required>
              <textarea id="address" className="input min-h-24" value={address} onChange={(event) => setAddress(event.target.value)} />
            </Field>
            <Field label="Payment method" name="payment-mode" required>
              {payments.loading && <p className="text-sm text-neutral-600">Loading payment methods…</p>}
              {payments.error && <ErrorMessage error={payments.error} />}
              {payments.data && (
                <select id="payment-mode" className="input" value={paymentId} onChange={(event) => setPaymentId(event.target.value)}>
                  <option value="">Select a payment method</option>
                  {payments.data.map((row) => (
                    <option key={row.id} value={row.id}>{row.name}</option>
                  ))}
                </select>
              )}
            </Field>
            {selectedPayment && <p className="-mt-2 text-sm leading-relaxed text-neutral-600">{selectedPayment.details}</p>}
            <Field label="Notes" name="notes">
              <textarea id="notes" className="input min-h-24" maxLength={2000} value={notes} onChange={(event) => setNotes(event.target.value)} />
            </Field>
            {formError && <p className="text-sm text-red-600">{formError}</p>}
            <button type="submit" className="btn btn-primary w-fit" disabled={saving || lines.length === 0}>
              {saving ? 'Confirming…' : 'Confirm Order'}
            </button>
          </form>
        )}
      </section>
    </>
  )
}
