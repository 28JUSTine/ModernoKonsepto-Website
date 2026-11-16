import { Mail, Phone } from 'lucide-react'
import QuotationForm from '../forms/QuotationForm'

export default function ContactSection({ site, defaultProducts, title = "We'd love to hear from you!" }) {
  return (
    <section className="container-page grid grid-cols-1 gap-10 py-14 sm:py-20 lg:grid-cols-[2fr_3fr] lg:gap-12 lg:py-28">
      <div>
        <h2 className="text-3xl font-medium sm:text-4xl">{title}</h2>
        <p className="mt-4 text-neutral-600">
          Reach out through any of the channels below, or send us the form. Attach your drawings so we can give you a more accurate quotation.
        </p>
        <ul className="mt-8 space-y-5">
          {site?.phones?.map((p) => (
            <li key={p.number} className="flex items-start gap-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-500 text-ink">
                <Phone className="size-4" />
              </span>
              <span>
                <a href={`tel:${p.number.replace(/\s/g, '')}`} className="font-medium underline decoration-brand-500 decoration-2 underline-offset-4">{p.number}</a>
                <span className="block text-sm text-neutral-500">SMS / Viber · {p.label}</span>
              </span>
            </li>
          ))}
          {site?.email && (
            <li className="flex items-center gap-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-500 text-ink">
                <Mail className="size-4" />
              </span>
              <a href={`mailto:${site.email}`} className="font-medium underline decoration-brand-500 decoration-2 underline-offset-4">{site.email}</a>
            </li>
          )}
        </ul>
      </div>
      <div className="rounded-2xl border border-neutral-200 p-5 shadow-sm sm:p-8 lg:p-10">
        <QuotationForm key={defaultProducts} defaultProducts={defaultProducts} />
      </div>
    </section>
  )
}
