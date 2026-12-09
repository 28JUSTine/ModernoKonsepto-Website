import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { Minus, Plus } from 'lucide-react'
import { useApi } from '../hooks/useApi'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import ProductCard from '../components/ProductCard'
import ProductEstimate from '../components/ProductEstimate'
import { ErrorMessage, Loading } from '../components/Status'
import NotFound from './NotFound'

function featureName(feature) {
  return typeof feature === 'string' ? feature : feature.name
}

function featureIcon(feature) {
  return typeof feature === 'string' ? '' : feature.icon || ''
}

export default function ProductDetailPage() {
  const { slug } = useParams()
  return <ProductDetail key={slug} slug={slug} />
}

function ProductDetail({ slug }) {
  const { data: product, loading, error } = useApi(`/api/products/${slug}`)
  const [colorIndex, setColorIndex] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [profileFailed, setProfileFailed] = useState(false)
  useDocumentTitle(product?.name)

  if (loading) return <Loading />
  if (error?.status === 404) return <NotFound />
  if (error) return <div className="py-20"><ErrorMessage error={error} /></div>

  const colors = product.colors ?? []
  const selected = colors[colorIndex] ?? colors[0]
  const category = product.category_info
  const shadeName = selected?.name || ''
  const measurements = [
    ['Height', selected?.height],
    ['Width', selected?.width],
    ['Thickness', selected?.thickness],
  ].filter(([, value]) => value)
  const accessories = selected?.accessories || []
  const profile = selected?.profile_url || ''

  return (
    <>
      <section className="container-page py-6 sm:py-10">
        <nav aria-label="Breadcrumb" className="text-xs tracking-wider text-neutral-500 uppercase">
          <Link to="/" className="hover:text-ink hover:underline hover:decoration-brand-500">Home</Link>
          <span className="mx-2">/</span>
          <Link to="/products" className="hover:text-ink hover:underline hover:decoration-brand-500">Products</Link>
          {category && (
            <>
              <span className="mx-2">/</span>
              <Link to={`/products?category=${category.slug}`} className="hover:text-ink hover:underline hover:decoration-brand-500">{category.short_name}</Link>
            </>
          )}
        </nav>

        <div className="mt-5 grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-10">
          <div>
            <img
              src={product.image}
              alt={`${product.name}${shadeName ? ` in ${shadeName}` : ''}`}
              className="aspect-[4/5] w-full rounded-lg bg-neutral-100 object-cover"
            />
          </div>

          <div>
            {product.subcategory && <p className="text-xs font-semibold tracking-[0.18em] text-neutral-500 uppercase">{product.subcategory}</p>}
            <h1 className="mt-2 text-4xl font-semibold tracking-tight uppercase sm:text-5xl">{product.name}</h1>

            {colors.length > 0 && (
              <div className="mt-6">
                <p className="text-sm">Shade: <span className="font-semibold uppercase">{shadeName}</span></p>
                <div className="mt-3 flex max-w-md flex-wrap gap-2">
                  {colors.map((color, index) => (
                    <button
                      key={`${color.name}-${index}`}
                      type="button"
                      onClick={() => { setColorIndex(index); setProfileFailed(false) }}
                      title={color.name}
                      aria-label={color.name}
                      aria-pressed={index === colorIndex}
                      className={`size-12 rounded-md ring-offset-2 ${index === colorIndex ? 'ring-2 ring-ink' : 'ring-1 ring-black/10'}`}
                      style={{ background: color.hex }}
                    />
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6">
              <p className="text-sm font-medium">Quantity</p>
              <div className="mt-2 inline-flex items-center border border-neutral-300">
                <button type="button" className="grid size-10 place-items-center" aria-label="Fewer" onClick={() => setQuantity((current) => Math.max(1, current - 1))}>
                  <Minus className="size-4" />
                </button>
                <span className="w-12 text-center text-sm font-medium">{quantity}</span>
                <button type="button" className="grid size-10 place-items-center" aria-label="More" onClick={() => setQuantity((current) => current + 1)}>
                  <Plus className="size-4" />
                </button>
              </div>
            </div>

            <ProductEstimate
              sellingPrice={selected?.selling_price ?? product.selling_price}
              slug={product.slug}
              name={product.name}
              shade={shadeName}
              quantity={quantity}
            />

            {measurements.length > 0 && (
              <div className="mt-8 max-w-md">
                <h2 className="text-sm font-semibold">Dimensions</h2>
                <dl className="mt-3 border-t border-neutral-200 text-sm">
                  {measurements.map(([label, value]) => (
                    <div key={label} className="grid grid-cols-2 border-b border-neutral-200 py-2">
                      <dt className="text-neutral-500">{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            {profile && !profileFailed && (
              <img
                src={profile}
                alt={`${product.name} profile`}
                className="mt-6 max-w-md"
                onError={() => setProfileFailed(true)}
              />
            )}

            {product.features?.length > 0 && (
              <div className="mt-8">
                <h2 className="text-sm font-semibold">Product features</h2>
                <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {product.features.map((feature) => {
                    const icon = featureIcon(feature)
                    const name = featureName(feature)
                    return (
                      <li key={name} className="flex items-center gap-2 rounded-full border border-neutral-300 px-3 py-2 text-sm">
                        {icon && <img src={icon} alt="" className="size-6 shrink-0 object-contain" />}
                        <span>{name}</span>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )}

            {accessories.length > 0 && (
              <div className="mt-8">
                <h2 className="text-sm font-semibold">Accessories needed</h2>
                <ul className="mt-3 flex flex-wrap gap-4">
                  {accessories.map((item) => (
                    <li key={`${item.name}-${item.size}`} className="w-24 text-center text-xs">
                      <span className="grid h-20 place-items-center rounded-md border border-neutral-300 px-2 font-medium">{item.name}</span>
                      {item.size && <span className="mt-1 block text-neutral-500">{item.size}</span>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </section>

      {product.related?.length > 0 && (
        <section className="bg-sand">
          <div className="container-page py-12 sm:py-16">
            <h2 className="text-2xl font-medium">You may also like</h2>
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:mt-8 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-4">
              {product.related.map((item) => <ProductCard key={item.slug} product={item} />)}
            </div>
          </div>
        </section>
      )}
    </>
  )
}
