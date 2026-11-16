import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { Search, X } from 'lucide-react'
import { useSite } from '../context/SiteContext'
import { useApi } from '../hooks/useApi'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import PageHeader from '../components/PageHeader'
import ProductCard from '../components/ProductCard'
import { ErrorMessage, Loading } from '../components/Status'

export default function Products() {
  const { categories } = useSite()
  const [params, setParams] = useSearchParams()
  const category = params.get('category') ?? ''
  const q = params.get('q') ?? ''
  const [draft, setDraft] = useState(q)

  useEffect(() => setDraft(q), [q])

  const active = categories.find((c) => c.slug === category)
  useDocumentTitle(active?.name ?? 'Products')

  const query = new URLSearchParams()
  if (category) query.set('category', category)
  if (q) query.set('q', q)
  const { data: products, loading, error } = useApi(`/api/products${query.size ? `?${query}` : ''}`)

  function update(next) {
    const merged = new URLSearchParams(params)
    for (const [key, value] of Object.entries(next)) {
      if (value) merged.set(key, value)
      else merged.delete(key)
    }
    setParams(merged)
  }

  const chip = (selected) =>
    `shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-sm transition ${
      selected ? 'border-brand-500 bg-brand-500 text-ink' : 'border-neutral-300 hover:border-brand-500 hover:bg-brand-50'
    }`

  return (
    <>
      <PageHeader
        title={active?.name ?? 'All Products'}
        description={active?.description ?? 'Browse our full range of wall panels, flooring, ceilings, and decorative surfaces.'}
        crumbs={active ? [{ label: 'Products', to: '/products' }, { label: active.short_name }] : [{ label: 'Products' }]}
      />

      <section className="container-page py-8 sm:py-12">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-wrap lg:px-0">
            <button type="button" className={chip(!category)} onClick={() => update({ category: '' })}>All</button>
            {categories.map((c) => (
              <button key={c.slug} type="button" className={chip(category === c.slug)} onClick={() => update({ category: c.slug })}>
                {c.short_name}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              update({ q: draft.trim() })
            }}
            className="relative w-full lg:max-w-xs"
          >
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-neutral-400" />
            <input
              type="search"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Search products"
              className="input pl-9"
              aria-label="Search products"
            />
          </form>
        </div>

        {q && (
          <div className="mt-6 flex items-center gap-2 text-sm text-neutral-600">
            Showing results for <strong className="text-ink">“{q}”</strong>
            <button type="button" onClick={() => update({ q: '' })} className="inline-flex items-center gap-1 text-ink underline decoration-brand-500 decoration-2 underline-offset-4">
              <X className="size-3.5" /> Clear
            </button>
          </div>
        )}

        <div className="mt-8 sm:mt-10">
          {loading ? (
            <Loading />
          ) : error ? (
            <ErrorMessage error={error} />
          ) : products.length === 0 ? (
            <p className="py-20 text-center text-neutral-500">No products match your search. Try a different keyword or category.</p>
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-3 xl:grid-cols-4">
              {products.map((p) => <ProductCard key={p.slug} product={p} />)}
            </div>
          )}
        </div>
      </section>
    </>
  )
}
