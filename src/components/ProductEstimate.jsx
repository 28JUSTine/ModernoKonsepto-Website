import { useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../context/AuthContext'
import { useApi } from '../hooks/useApi'

function formatPesos(amount) {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 2,
  }).format(amount)
}

function wholeQuantity(value) {
  const quantity = Number.parseInt(value, 10)
  if (!Number.isInteger(quantity) || quantity < 1) return null
  return quantity
}

function lineTotal(quantity, sellingPrice) {
  return Math.round(quantity * sellingPrice * 100) / 100
}

export default function ProductEstimate({ sellingPrice, returnPath }) {
  const { user, loading } = useAuth()
  const [quantityText, setQuantityText] = useState('1')
  const [municipalityId, setMunicipalityId] = useState('')
  const fees = useApi(user ? '/api/delivery-fees' : null)

  const quantity = wholeQuantity(quantityText)
  const price = Number(sellingPrice)
  const hasPrice = Number.isFinite(price)
  const feeList = fees.data ?? []
  const selectedFee = feeList.find((row) => String(row.id) === municipalityId)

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
          {' to see the estimated total and the delivery fee.'}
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
        </>
      )}
    </div>
  )
}
