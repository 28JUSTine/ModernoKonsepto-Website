import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router'
import { Mail, MessageCircle, Minus, Plus } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useSite } from '../context/SiteContext'
import { useQuotation } from '../context/QuotationContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import PageHeader from '../components/PageHeader'
import { Loading } from '../components/Status'
import QuotationForm from '../components/forms/QuotationForm'

function productLabel(item) {
  return item.shade ? `${item.name} — ${item.shade}` : item.name
}

export default function Quotation() {
  useDocumentTitle('Request Quotation')
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  const { site, branches } = useSite()
  const { items, setQuantity, removeItem } = useQuotation()

  useEffect(() => {
    if (!loading && !user) navigate('/login', { state: { from: '/quotation' } })
  }, [loading, user, navigate])

  if (loading || !user) return <Loading />

  return (
    <>
      <PageHeader
        title="Request a Quotation"
        crumbs={[{ label: 'Request Quotation' }]}
      />
      <section className="container-page grid items-start gap-8 py-10 md:grid-cols-2">
        <div>
          <h2 className="text-lg font-medium">Products</h2>
          {items.length === 0 ? (
            <p className="mt-3 text-sm text-neutral-600">
              No products yet.{' '}
              <Link to="/products" className="underline decoration-brand-500 decoration-2 underline-offset-4">Browse the catalog</Link>
              {' '}and choose Add to quotation.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-neutral-100">
              {items.map((item) => (
                <li key={item.slug} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <span className="min-w-0 flex-1">{productLabel(item)}</span>
                  <div className="flex items-center gap-3">
                    <div className="inline-flex items-center border border-neutral-300">
                      <button type="button" className="grid size-8 place-items-center" aria-label="Fewer" onClick={() => setQuantity(item.slug, item.quantity - 1)}>
                        <Minus className="size-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                      <button type="button" className="grid size-8 place-items-center" aria-label="More" onClick={() => setQuantity(item.slug, item.quantity + 1)}>
                        <Plus className="size-3.5" />
                      </button>
                    </div>
                    <button type="button" className="text-sm text-red-600" onClick={() => removeItem(item.slug)}>Remove</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="rounded-2xl border border-neutral-200 p-5 shadow-sm sm:p-8">
          <QuotationForm />
        </div>
      </section>
      <section className="container-page pb-14">
        <h2 className="text-lg font-medium">Get in touch</h2>
        <p className="mt-2 text-sm text-neutral-600">
          The nearest page is shown beside your location. Open Messenger when you are ready to send the quotation.
        </p>
        <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-4">
          {branches.map((branch) => (
            <li key={branch.id} className="flex items-start gap-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-500 text-ink">
                <MessageCircle className="size-4" />
              </span>
              <span>
                <span className="block text-sm font-medium">{branch.name}</span>
                <span className="block text-xs text-neutral-500">{branch.city || 'Location not set'}</span>
                {branch.messenger_url ? (
                  <a href={branch.messenger_url} target="_blank" rel="noreferrer" className="text-xs font-medium underline decoration-brand-500 decoration-2 underline-offset-4">
                    Messenger
                  </a>
                ) : (
                  <span className="block text-xs text-neutral-500">Messenger link is not set yet.</span>
                )}
              </span>
            </li>
          ))}
          {site?.email && (
            <li className="flex items-center gap-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-500 text-ink">
                <Mail className="size-4" />
              </span>
              <a href={`mailto:${site.email}`} className="text-sm font-medium underline decoration-brand-500 decoration-2 underline-offset-4">{site.email}</a>
            </li>
          )}
        </ul>
      </section>
    </>
  )
}
