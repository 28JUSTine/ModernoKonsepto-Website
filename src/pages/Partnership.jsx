import { Check } from 'lucide-react'
import { useSite } from '../context/SiteContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import PageHeader from '../components/PageHeader'
import PartnershipForm from '../components/forms/PartnershipForm'

export default function Partnership() {
  useDocumentTitle('Partner With Us')
  const { site } = useSite()
  const partner = site?.partner

  return (
    <>
      <PageHeader title="Partner With Us" description={partner?.body} crumbs={[{ label: 'Partnership' }]} />
      <section className="container-page grid grid-cols-1 gap-10 py-10 sm:py-16 lg:grid-cols-[2fr_3fr] lg:gap-12">
        <div>
          <h2 className="text-2xl font-medium">Dealer benefits</h2>
          <ul className="mt-6 space-y-4">
            {partner?.benefits.map((b) => (
              <li key={b} className="flex items-start gap-3">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand-100 text-brand-700">
                  <Check className="size-4" />
                </span>
                <span className="pt-0.5">{b}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-neutral-200 p-5 shadow-sm sm:p-8 lg:p-10">
          <h2 className="text-2xl font-medium">Dealer application</h2>
          <p className="mt-2 mb-8 text-sm text-neutral-600">Fill in your details and our dealership team will get in touch.</p>
          <PartnershipForm />
        </div>
      </section>
    </>
  )
}
