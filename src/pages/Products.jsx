import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { useSite } from '../context/SiteContext'
import { useApi } from '../hooks/useApi'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import PageHeader from '../components/PageHeader'
import ProductCard from '../components/ProductCard'
import ProductTree from '../components/ProductTree'
import { ErrorMessage, Loading } from '../components/Status'
import { buildCatalog, collectBranchKeys, collectSlugs, filterCatalog, leafCount } from '../lib/catalogTree'

const SECTIONS = ['Indoor', 'Outdoor']

function matchingCount(nodes) {
  return nodes.reduce((total, node) => total + leafCount(node), 0)
}

export default function Products() {
  const { categories } = useSite()
  const [params, setParams] = useSearchParams()
  const category = params.get('category') ?? ''
  const q = params.get('q') ?? ''
  const [draft, setDraft] = useState(q)
  const [section, setSection] = useState('Indoor')
  const [sectionChosen, setSectionChosen] = useState(false)
  const [openKeys, setOpenKeys] = useState(() => new Set())

  useEffect(() => setDraft(q), [q])

  useEffect(() => {
    setSectionChosen(false)
  }, [category])

  const active = categories.find((item) => item.slug === category)
  useDocumentTitle(active?.name ?? 'Products')

  const query = category ? `?category=${encodeURIComponent(category)}` : ''
  const { data: products, loading, error } = useApi(`/api/products${query}`)

  const catalog = useMemo(() => buildCatalog(products ?? []), [products])
  const visible = useMemo(() => filterCatalog(catalog[section] ?? [], q), [catalog, section, q])
  const preview = useMemo(() => {
    const bySlug = new Map((products ?? []).map((item) => [item.slug, item]))
    return collectSlugs(visible.nodes).map((slug) => bySlug.get(slug)).filter(Boolean)
  }, [products, visible.nodes])

  useEffect(() => {
    if (q) setOpenKeys(new Set(visible.openKeys))
  }, [q, visible.openKeys])

  useEffect(() => {
    if (!q || visible.nodes.length > 0) return
    const other = section === 'Indoor' ? 'Outdoor' : 'Indoor'
    if (filterCatalog(catalog[other] ?? [], q).nodes.length > 0) setSection(other)
  }, [q, visible.nodes.length, section, catalog])

  useEffect(() => {
    if (sectionChosen) return
    if (catalog.Indoor.length === 0 && catalog.Outdoor.length > 0) setSection('Outdoor')
  }, [catalog, sectionChosen])

  function update(next) {
    const merged = new URLSearchParams(params)
    for (const [key, value] of Object.entries(next)) {
      if (value) merged.set(key, value)
      else merged.delete(key)
    }
    setParams(merged)
  }

  function toggle(key) {
    setOpenKeys((current) => {
      const next = new Set(current)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  function expandAll() {
    setOpenKeys(new Set(collectBranchKeys(visible.nodes)))
  }

  function collapseAll() {
    setOpenKeys(new Set())
  }

  const status = q
    ? `${matchingCount(visible.nodes)} matching item(s). Parent groups stay open so the list keeps its order.`
    : ''

  return (
    <>
      <PageHeader
        title={active?.name ?? 'Product hierarchy'}
        description={active?.description ?? 'Click the plus or minus beside a group to expand or collapse what belongs under it.'}
        crumbs={active ? [{ label: 'Products', to: '/products' }, { label: active.short_name }] : [{ label: 'Products' }]}
      />

      <section className="container-page py-8 sm:py-12">
        <div className="grid items-start gap-8 lg:grid-cols-[300px_minmax(0,1fr)]">
          <aside className="lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto">
            <form
              className="flex flex-col gap-2"
              onSubmit={(event) => {
                event.preventDefault()
                update({ q: draft.trim() })
              }}
            >
              <input
                type="search"
                value={draft}
                onChange={(event) => {
                  const value = event.target.value
                  setDraft(value)
                  update({ q: value.trim() })
                }}
                placeholder="Search product or type name..."
                aria-label="Search products"
                className="input"
              />
              <div className="flex gap-2">
                <button type="button" className="rounded-lg border border-brand-300 bg-brand-100 px-3 py-2 text-sm font-semibold" onClick={expandAll}>
                  Expand all
                </button>
                <button type="button" className="rounded-lg border border-brand-300 bg-brand-100 px-3 py-2 text-sm font-semibold" onClick={collapseAll}>
                  Collapse all
                </button>
              </div>
            </form>

            <div className="mt-4 flex gap-2">
              {SECTIONS.map((name) => (
                <button
                  key={name}
                  type="button"
                  className={`rounded-lg border px-4 py-2 text-sm ${
                    section === name ? 'border-brand-500 bg-brand-500 font-semibold' : 'border-neutral-200 bg-white'
                  }`}
                  onClick={() => {
                    setSectionChosen(true)
                    setSection(name)
                  }}
                >
                  {name}
                </button>
              ))}
            </div>

            {active && (
              <p className="mt-4 text-sm text-neutral-600">
                Showing {active.name}.{' '}
                <button type="button" className="underline decoration-brand-500 decoration-2 underline-offset-4" onClick={() => update({ category: '' })}>
                  Show the full catalog
                </button>
              </p>
            )}

            <div className="mt-4 max-h-80 overflow-y-auto rounded-xl border border-neutral-200 p-4 lg:max-h-none lg:overflow-visible lg:border-0 lg:p-0">
              {loading ? (
                <Loading />
              ) : error ? (
                <ErrorMessage error={error} />
              ) : (
                <ProductTree nodes={visible.nodes} openKeys={openKeys} onToggle={toggle} />
              )}
              {status && <p className="mt-3 text-xs text-neutral-500">{status}</p>}
            </div>
          </aside>

          <div>
            {loading ? (
              <Loading />
            ) : error ? (
              <ErrorMessage error={error} />
            ) : preview.length === 0 ? (
              <p className="text-sm text-neutral-500">No products match this view.</p>
            ) : (
              <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 xl:grid-cols-3">
                {preview.map((product) => <ProductCard key={product.slug} product={product} />)}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
