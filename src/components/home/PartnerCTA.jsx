import { Link } from 'react-router'
import { Check, Handshake } from 'lucide-react'

export default function PartnerCTA({ partner }) {
  if (!partner) return null

  return (
    <section className="bg-brand-700 text-white">
      <div className="container-page grid grid-cols-1 items-center gap-8 py-14 sm:gap-10 sm:py-20 lg:grid-cols-2">
        <div>
          <span className="grid size-12 place-items-center rounded-full bg-white/10">
            <Handshake className="size-6" />
          </span>
          <h2 className="mt-6 text-3xl font-medium uppercase sm:text-4xl">{partner.headline}</h2>
          <p className="mt-4 max-w-lg text-white/80">{partner.body}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/partnership" className="btn btn-light">Become a Dealer</Link>
            <Link to="/locate" className="btn border border-white/40 text-white hover:bg-white/10">Store Locator</Link>
          </div>
        </div>
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
          {partner.benefits.map((b) => (
            <li key={b} className="flex items-start gap-3 rounded-xl bg-white/10 p-4 sm:p-5">
              <Check className="mt-0.5 size-5 shrink-0 text-brand-200" />
              <span>{b}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
