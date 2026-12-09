import { Link, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext'
import { rememberQuotation, useQuotation } from '../context/QuotationContext'
import { formatPesos } from '../lib/money'

export default function ProductEstimate({ sellingPrice, slug, name, shade, quantity }) {
  const { user, loading } = useAuth()
  const { chooseItem, hasItem } = useQuotation()
  const navigate = useNavigate()
  const price = Number(sellingPrice)
  const hasPrice = !loading && Boolean(user) && Number.isFinite(price)
  const choice = { slug, name, shade, quantity }

  function addToQuotation() {
    if (loading) return
    if (!user) {
      rememberQuotation(choice, true)
      navigate('/login', { state: { from: `/products/${slug}` } })
      return
    }
    chooseItem(choice)
  }

  function openQuotation() {
    if (loading) return
    if (!user) {
      rememberQuotation(choice, true)
      navigate('/login', { state: { from: '/quotation' } })
      return
    }
    chooseItem(choice)
    navigate('/quotation')
  }

  return (
    <div className="mt-8 grid max-w-md gap-5">
      {hasPrice && <p className="text-lg font-medium">{formatPesos(price)}</p>}
      {!loading && !user && (
        <p className="text-sm text-neutral-600">
          <Link to="/login" className="font-medium underline decoration-brand-500 decoration-2 underline-offset-4">Log in</Link>
          {' '}to see the price.
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <button type="button" className="btn btn-primary w-fit" onClick={openQuotation}>Get Quotation</button>
        <button type="button" className="btn btn-outline w-fit" onClick={addToQuotation}>
          {hasItem(slug) ? 'Added' : 'Add to quotation'}
        </button>
      </div>
    </div>
  )
}
