import { Mail, MessageCircle } from 'lucide-react'
import { useSite } from '../../context/SiteContext'
import QuotationForm from '../forms/QuotationForm'

export default function ContactSection({ site, defaultProducts, title = "We'd love to hear from you!" }) {
  const { branches } = useSite()

  return (
    <section className="container-page grid grid-cols-1 gap-10 py-14 sm:py-20 lg:grid-cols-[2fr_3fr] lg:gap-12 lg:py-28">
      <div>
        <h2 className="text-3xl font-medium sm:text-4xl">{title}</h2>
        <p className="mt-4 text-neutral-600">
          Enter your city or municipality. The nearest page is shown first. Open Messenger when you are ready to send the quotation.
        </p>
        <ul className="mt-8 space-y-5">
          {branches.map((branch) => (
            <li key={branch.id} className="flex items-start gap-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-500 text-ink">
                <MessageCircle className="size-4" />
              </span>
              <span>
                <span className="block font-medium">{branch.name}</span>
                <span className="block text-sm text-neutral-500">{branch.city || 'Location not set'}</span>
                {branch.messenger_url ? (
                  <a
                    href={branch.messenger_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm font-medium underline decoration-brand-500 decoration-2 underline-offset-4"
                  >
                    Messenger
                  </a>
                ) : (
                  <span className="block text-sm text-neutral-500">Messenger link is not set yet.</span>
                )}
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
