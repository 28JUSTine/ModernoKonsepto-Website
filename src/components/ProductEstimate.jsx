import { useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { lineTotal } from '../lib/cart'
import { formatPesos } from '../lib/money'

function wholeQuantity(value) {
  const quantity = Number.parseInt(value, 10)
  if (!Number.isInteger(quantity) || quantity < 1) return null
  return quantity
}

export default function ProductEstimate({ sellingPrice, materialSlug, materialName }) {
  const { user, loading } = useAuth()
  const { addItem } = useCart()
  const canUseCart = !loading && user?.role !== 'admin'
  const [quantityText, setQuantityText] = useState('1')
  const [formError, setFormError] = useState('')
  const [added, setAdded] = useState(false)

  const quantity = wholeQuantity(quantityText)
  const price = Number(sellingPrice)
  const hasPrice = Number.isFinite(price)

  function addToCart() {
    setFormError('')
    setAdded(false)
    if (!quantity) {
      setFormError('Enter a quantity of at least 1.')
      return
    }
    if (!hasPrice) {
      setFormError('This material does not have a selling price yet.')
      return
    }
    addItem({ slug: materialSlug, name: materialName, unitPrice: price, quantity })
    setAdded(true)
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
          onChange={(event) => {
            setQuantityText(event.target.value)
            setAdded(false)
          }}
        />
      </div>

      {quantity != null && hasPrice && (
        <p className="text-lg font-medium">Estimated total: {formatPesos(lineTotal(quantity, price))}</p>
      )}
      {quantity == null && <p className="text-sm text-neutral-600">Enter a quantity of at least 1.</p>}
      {quantity != null && !hasPrice && <p className="text-sm text-neutral-600">This material does not have a selling price yet.</p>}
      {formError && <p className="text-sm text-red-600">{formError}</p>}
      {canUseCart && added && (
        <p className="text-sm text-neutral-700">
          Added to cart.{' '}
          <Link to="/cart" className="font-medium underline decoration-brand-500 decoration-2 underline-offset-4">View cart</Link>
        </p>
      )}
      {canUseCart && (
        <button type="button" className="btn btn-primary w-fit" onClick={addToCart}>Add to Cart</button>
      )}
    </div>
  )
}
