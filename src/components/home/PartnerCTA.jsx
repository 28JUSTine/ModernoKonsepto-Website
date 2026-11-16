import { Link } from 'react-router'
import { Check, Handshake } from 'lucide-react'

export default function PartnerCTA({ partner }) {
  if (!partner) return null

  return (
    <section className="bg-brand-500 text-ink">
      <div className="container-page grid grid-cols-1 items-center gap-8 py-14 sm:gap-10 sm:py-20 lg:grid-cols-2">
        <div>
          <span className="grid size-12 place-items-center rounded-full bg-ink text-brand-500">
            <Handshake className="size-6" />
          </span>
          <h2 className="mt-6 text-3xl font-medium uppercase sm:text-4xl">{partner.headline}</h2>
          <p className="mt-4 max-w-lg text-ink/80">{partner.body}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/partnership" className="btn btn-dark">Become a Dealer</Link>
            <Link to="/locate" className="btn border border-ink/30 hover:bg-ink hover:text-white">Store Locator</Link>
          </div>
        </div>
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
          {partner.benefits.map((b) => (
            <li key={b} className="flex items-start gap-3 rounded-xl bg-white p-4 sm:p-5">
              <Check className="mt-0.5 size-5 shrink-0" />
              <span>{b}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
