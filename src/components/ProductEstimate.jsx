import { Link } from 'react-router'
import { useAuth } from '../context/AuthContext'
import { formatPesos } from '../lib/money'

export default function ProductEstimate({ sellingPrice, materialName }) {
  const { user, loading } = useAuth()
  const price = Number(sellingPrice)
  const hasPrice = !loading && Boolean(user) && Number.isFinite(price)
  const quotation = `/quotation?product=${encodeURIComponent(materialName)}`

  return (
    <div className="mt-8 grid max-w-md gap-5">
      {hasPrice && <p className="text-lg font-medium">{formatPesos(price)}</p>}
      {!loading && !user && (
        <p className="text-sm text-neutral-600">
          <Link to="/login" className="font-medium underline decoration-brand-500 decoration-2 underline-offset-4">Log in</Link>
          {' '}to see the price.
        </p>
      )}
      <Link to={quotation} className="btn btn-primary w-fit">Get Quotation</Link>
    </div>
  )
}
