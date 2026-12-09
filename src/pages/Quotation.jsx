import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext'
import { useSite } from '../context/SiteContext'
import { quotationLine, useQuotation } from '../context/QuotationContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import PageHeader from '../components/PageHeader'
import { Loading } from '../components/Status'
import ContactSection from '../components/home/ContactSection'

export default function Quotation() {
  useDocumentTitle('Request Quotation')
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  const { site } = useSite()
  const { items, removeItem } = useQuotation()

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
      <section className="container-page pt-10">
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
              <li key={item.slug} className="flex items-center justify-between gap-3 py-3">
                <span>{quotationLine(item)}</span>
                <button type="button" className="text-sm text-red-600" onClick={() => removeItem(item.slug)}>Remove</button>
              </li>
            ))}
          </ul>
        )}
      </section>
      <ContactSection site={site} title="Get in touch" />
    </>
  )
}
