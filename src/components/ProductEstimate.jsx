import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext'
import { useApi } from '../hooks/useApi'
import { apiPost } from '../lib/api'
import { formatPesos } from '../lib/money'

function wholeQuantity(value) {
  const quantity = Number.parseInt(value, 10)
  if (!Number.isInteger(quantity) || quantity < 1) return null
  return quantity
}

function lineTotal(quantity, sellingPrice) {
  return Math.round(quantity * sellingPrice * 100) / 100
}

export default function ProductEstimate({ sellingPrice, returnPath, materialSlug }) {
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  const [quantityText, setQuantityText] = useState('1')
  const [municipalityId, setMunicipalityId] = useState('')
  const [pageNameId, setPageNameId] = useState('')
  const [paymentModeId, setPaymentModeId] = useState('')
  const [deliveryModeId, setDeliveryModeId] = useState('')
  const [formError, setFormError] = useState('')
  const [placing, setPlacing] = useState(false)

  const fees = useApi(user ? '/api/delivery-fees' : null)
  const pages = useApi(user ? '/api/page-names' : null)
  const payments = useApi(user ? '/api/payment-modes' : null)
  const deliveries = useApi(user ? '/api/delivery-modes' : null)

  const quantity = wholeQuantity(quantityText)
  const price = Number(sellingPrice)
  const hasPrice = Number.isFinite(price)
  const feeList = fees.data ?? []
  const selectedFee = feeList.find((row) => String(row.id) === municipalityId)
  const selectedPayment = (payments.data ?? []).find((row) => String(row.id) === paymentModeId)

  async function placeOrder() {
    setFormError('')
    if (!quantity) {
      setFormError('Enter a quantity of at least 1.')
      return
    }
    if (!pageNameId) {
      setFormError('Choose a page.')
      return
    }
    if (!paymentModeId) {
      setFormError('Choose a payment method.')
      return
    }
    if (!deliveryModeId) {
      setFormError('Choose a delivery mode.')
      return
    }
    if (feeList.length > 0 && !selectedFee) {
      setFormError('Choose a municipality to see the delivery fee.')
      return
    }

    setPlacing(true)
    try {
      await apiPost('/api/orders', {
        material_slug: materialSlug,
        quantity,
        municipality: selectedFee ? selectedFee.municipality : '',
        page_name_id: Number(pageNameId),
        payment_mode_id: Number(paymentModeId),
        delivery_mode_id: Number(deliveryModeId),
      })
      navigate('/orders')
    } catch (err) {
      setFormError(err.message || 'The order could not be saved.')
    } finally {
      setPlacing(false)
    }
  }

  return (
    <div className="mt-8 grid max-w-md gap-5">
      <div>
        <label htmlFor="quantity" className="label">Quantity</label>
        <input
          id="quantity"
          className="input max-w-32"
          type="number"
          min="1"
          step="1"
          inputMode="numeric"
          value={quantityText}
          onChange={(event) => setQuantityText(event.target.value)}
        />
      </div>

      {loading && <p className="text-sm text-neutral-600">Checking your account…</p>}

      {!loading && !user && (
        <p className="text-sm leading-relaxed text-neutral-700">
          <Link to="/login" state={{ from: returnPath }} className="font-medium underline decoration-brand-500 decoration-2 underline-offset-4">Log in</Link>
          {' or '}
          <Link to="/signup" state={{ from: returnPath }} className="font-medium underline decoration-brand-500 decoration-2 underline-offset-4">sign up</Link>
          {' to see the estimated total, the delivery fee, the page, and the payment methods.'}
        </p>
      )}

      {!loading && user && (
        <>
          {quantity == null && <p className="text-sm text-neutral-600">Enter a quantity of at least 1.</p>}
          {quantity != null && !hasPrice && <p className="text-sm text-neutral-600">This material does not have a selling price yet.</p>}
          {quantity != null && hasPrice && (
            <p className="text-lg font-medium">Estimated total: {formatPesos(lineTotal(quantity, price))}</p>
          )}

          <div>
            <label htmlFor="municipality" className="label">Municipality</label>
            {fees.loading && <p className="text-sm text-neutral-600">Loading delivery fees…</p>}
            {fees.error && <p className="text-sm text-red-600">The delivery fees could not be loaded.</p>}
            {fees.data && feeList.length === 0 && (
              <p className="text-sm text-neutral-600">No delivery fees have been added yet.</p>
            )}
            {feeList.length > 0 && (
              <select
                id="municipality"
                className="input"
                value={municipalityId}
                onChange={(event) => setMunicipalityId(event.target.value)}
              >
                <option value="">Select a municipality</option>
                {feeList.map((row) => (
                  <option key={row.id} value={row.id}>{row.municipality}</option>
                ))}
              </select>
            )}
          </div>

          {selectedFee && (
            <p className="text-lg font-medium">Estimated delivery fee: {formatPesos(selectedFee.fee)}</p>
          )}

          <div>
            <label htmlFor="page-name" className="label">Page</label>
            <select
              id="page-name"
              className="input"
              value={pageNameId}
              onChange={(event) => setPageNameId(event.target.value)}
            >
              <option value="">Select a page</option>
              {(pages.data ?? []).map((row) => (
                <option key={row.id} value={row.id}>{row.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="payment-mode" className="label">Payment method</label>
            <select
              id="payment-mode"
              className="input"
              value={paymentModeId}
              onChange={(event) => setPaymentModeId(event.target.value)}
            >
              <option value="">Select a payment method</option>
              {(payments.data ?? []).map((row) => (
                <option key={row.id} value={row.id}>{row.name}</option>
              ))}
            </select>
            {selectedPayment && <p className="mt-2 text-sm leading-relaxed text-neutral-600">{selectedPayment.details}</p>}
          </div>

          <div>
            <label htmlFor="delivery-mode" className="label">Delivery</label>
            <select
              id="delivery-mode"
              className="input"
              value={deliveryModeId}
              onChange={(event) => setDeliveryModeId(event.target.value)}
            >
              <option value="">Select a delivery mode</option>
              {(deliveries.data ?? []).map((row) => (
                <option key={row.id} value={row.id}>{row.name}</option>
              ))}
            </select>
          </div>

          {user.role === 'buyer' ? (
            <>
              {formError && <p className="text-sm text-red-600">{formError}</p>}
              <button type="button" className="btn btn-primary" onClick={placeOrder} disabled={placing}>
                {placing ? 'Placing order…' : 'Place order'}
              </button>
            </>
          ) : (
            <p className="text-sm text-neutral-600">Admins record a sale from the sales order form. Buyers choose the page when they place an order.</p>
          )}
        </>
      )}
    </div>
  )
}
