import { Link, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext'
import { rememberQuotation, useQuotation } from '../context/QuotationContext'
import Swatch from './Swatch'

export default function ProductCard({ product }) {
  const { user, loading } = useAuth()
  const { addItem, hasItem } = useQuotation()
  const navigate = useNavigate()
  const location = useLocation()
  const colors = product.colors?.map((c) => c.hex) ?? []
  const added = hasItem(product.slug)

  return (
    <article className="flex flex-col">
      <Link to={`/products/${product.slug}`} className="group flex flex-1 flex-col">
      <Swatch
        image={product.image}
        colors={colors}
        alt={product.name}
        className="aspect-square rounded-lg transition duration-300 group-hover:shadow-lg sm:aspect-[4/3]"
      />
      <div className="mt-3 flex-1 sm:mt-4">
        <h3 className="text-sm leading-snug font-medium decoration-brand-500 decoration-2 underline-offset-4 group-hover:underline sm:text-base">{product.name}</h3>
        {product.price && <p className="mt-1 text-sm font-medium">{product.price}</p>}
        {!loading && !user && !product.price && (
          <p className="mt-1 text-sm text-neutral-600">Log in to see the price</p>
        )}
        {product.subcategory && <p className="mt-1 text-sm text-neutral-600">{product.subcategory}</p>}
      </div>
      {product.colors?.length > 0 && (
        <div className="mt-2 flex items-center gap-1 sm:mt-3 sm:gap-1.5">
          {product.colors.slice(0, 5).map((c) => (
            <span key={c.name} title={c.name} className="size-3.5 rounded-full ring-1 ring-black/10 sm:size-4" style={{ background: c.hex }} />
          ))}
          <span className="ml-1 text-xs text-neutral-500">
            {product.colors.length} {product.colors.length === 1 ? 'color' : 'colors'}
          </span>
        </div>
      )}
    </Link>
      <button
        type="button"
        className="btn btn-outline mt-3 w-full"
        onClick={() => {
          const item = { slug: product.slug, name: product.name, quantity: 1 }
          if (loading) return
          if (!user) {
            rememberQuotation(item, false)
            navigate('/login', { state: { from: `${location.pathname}${location.search}` } })
            return
          }
          addItem(item)
        }}
      >
        {added ? 'Added' : 'Add to quotation'}
      </button>
    </article>
  )
}
