import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { Check } from 'lucide-react'
import { useApi } from '../hooks/useApi'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import ProductCard from '../components/ProductCard'
import ProductEstimate from '../components/ProductEstimate'
import Swatch from '../components/Swatch'
import { ErrorMessage, Loading } from '../components/Status'
import NotFound from './NotFound'

export default function ProductDetailPage() {
  const { slug } = useParams()
  return <ProductDetail key={slug} slug={slug} />
}

function ProductDetail({ slug }) {
  const { data: product, loading, error } = useApi(`/api/products/${slug}`)
  const [colorIndex, setColorIndex] = useState(0)
  useDocumentTitle(product?.name)

  if (loading) return <Loading />
  if (error?.status === 404) return <NotFound />
  if (error) return <div className="py-20"><ErrorMessage error={error} /></div>

  const colors = product.colors ?? []
  const selected = colors[colorIndex] ?? colors[0]
  const previewColors = selected ? [selected.hex, ...colors.filter((c) => c !== selected).map((c) => c.hex)] : []
  const category = product.category_info

  return (
    <>
      <section className="container-page py-6 sm:py-10 lg:py-16">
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

        <div className="mt-5 grid grid-cols-1 gap-8 sm:mt-8 lg:grid-cols-2 lg:gap-12">
          <Swatch
            key={`${slug}-${colorIndex}`}
            image={product.image}
            colors={previewColors}
            alt={`${product.name}${selected ? ` in ${selected.name}` : ''}`}
            className="aspect-[4/3] rounded-2xl sm:aspect-square lg:sticky lg:top-28 lg:self-start"
          />

          <div>
            {category && <p className="inline-block rounded-full bg-brand-500 px-3 py-1 text-xs font-semibold tracking-[0.25em] text-ink uppercase">{category.name}</p>}
            <h1 className="mt-3 text-3xl font-medium sm:text-4xl">{product.name}</h1>
            <p className="mt-3 text-base text-neutral-600 sm:mt-4 sm:text-lg">{product.summary}</p>

            {colors.length > 0 && (
              <div className="mt-8">
                <p className="text-sm font-medium">
                  Color: <span className="text-neutral-600">{selected?.name}</span>
                </p>
                <div className="mt-3 flex flex-wrap gap-3">
                  {colors.map((c, i) => (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setColorIndex(i)}
                      title={c.name}
                      aria-label={c.name}
                      aria-pressed={i === colorIndex}
                      className={`size-10 rounded-full ring-offset-2 transition ${i === colorIndex ? 'ring-2 ring-ink' : 'ring-1 ring-black/10 hover:ring-brand-500'}`}
                      style={{ background: c.hex }}
                    />
                  ))}
                </div>
              </div>
            )}

            <ProductEstimate sellingPrice={selected?.selling_price ?? product.selling_price} materialName={selected ? `${product.name} — ${selected.name}` : product.name} />

            <p className="mt-10 leading-relaxed text-neutral-700">{product.description}</p>

            {product.features?.length > 0 && (
              <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {product.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm">
                    <Check className="mt-0.5 size-4 shrink-0" /> {f}
                  </li>
                ))}
              </ul>
            )}

            {(selected?.dimensions || product.specs) && (
              <div className="mt-10">
                <h2 className="text-sm font-semibold tracking-widest uppercase">Specifications</h2>
                <dl className="mt-4 divide-y divide-neutral-200 border-y border-neutral-200 text-sm">
                  {selected?.dimensions && (
                    <div className="grid grid-cols-[110px_1fr] gap-3 py-3 sm:grid-cols-[140px_1fr] sm:gap-4">
                      <dt className="text-neutral-500">Dimensions</dt>
                      <dd>{selected.dimensions}</dd>
                    </div>
                  )}
                  {Object.entries(product.specs || {})
                    .filter(([label]) => !(selected?.dimensions && label === 'Dimensions'))
                    .map(([label, value]) => (
                      <div key={label} className="grid grid-cols-[110px_1fr] gap-3 py-3 sm:grid-cols-[140px_1fr] sm:gap-4">
                        <dt className="text-neutral-500">{label}</dt>
                        <dd>{value}</dd>
                      </div>
                    ))}
                </dl>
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
              {product.related.map((p) => <ProductCard key={p.slug} product={p} />)}
            </div>
          </div>
        </section>
      )}
    </>
  )
}
