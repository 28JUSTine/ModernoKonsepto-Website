import { useSearchParams } from 'react-router'
import { useSite } from '../context/SiteContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import PageHeader from '../components/PageHeader'
import ContactSection from '../components/home/ContactSection'

export default function Quotation() {
  useDocumentTitle('Request Quotation')
  const { site } = useSite()
  const [params] = useSearchParams()

  return (
    <>
      <PageHeader
        title="Request a Quotation"
        description="Tell us about your project and we'll prepare a quotation within 1–2 business days."
        crumbs={[{ label: 'Request Quotation' }]}
      />
      <ContactSection site={site} defaultProducts={params.get('product') ?? ''} title="Get in touch" />
    </>
  )
}
