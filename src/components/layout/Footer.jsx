import { Link } from 'react-router'
import { Mail, MessageCircle } from 'lucide-react'
import { useSite } from '../../context/SiteContext'
import { HOUSE_BRANDS } from '../../lib/brands'
import SocialIcons from '../SocialIcons'

const COMPANY_LINKS = [
  { to: '/about', label: 'About Us' },
  { to: '/portfolio', label: 'Portfolio' },
  { to: '/partnership', label: 'Partner With Us' },
  { to: '/locate', label: 'Store Locator' },
  { to: '/quotation', label: 'Request Quotation' },
]

export default function Footer() {
  const { site, categories, branches } = useSite()

  return (
    <footer className="bg-ink text-white/80">
      <div className="container-page grid grid-cols-2 gap-x-6 gap-y-10 py-12 sm:py-16 lg:grid-cols-4 lg:gap-12">
        <div className="col-span-2 lg:col-span-1">
          <img src="/brands/moderno-konsepto.png" alt="Moderno Konsepto" className="h-36 w-auto rounded-lg" />
          <p className="mt-5 text-sm leading-relaxed">{site?.tagline}</p>
          <ul className="mt-6 flex flex-wrap gap-2">
            {HOUSE_BRANDS.map((brand) => (
              <li key={brand.name} className="grid size-24 shrink-0 place-items-center rounded-lg bg-white p-1.5">
                <img src={brand.src} alt={brand.name} className="size-20 object-contain" />
              </li>
            ))}
          </ul>
          <SocialIcons socials={site?.socials} className="mt-6 text-white" />
        </div>

        <div>
          <h3 className="text-sm font-semibold tracking-widest text-white uppercase">Products</h3>
          <ul className="mt-5 space-y-3 text-sm">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link to={`/products?category=${c.slug}`} className="hover:text-white">{c.name}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold tracking-widest text-white uppercase">Company</h3>
          <ul className="mt-5 space-y-3 text-sm">
            {COMPANY_LINKS.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="hover:text-white">{link.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="col-span-2 lg:col-span-1">
          <h3 className="text-sm font-semibold tracking-widest text-white uppercase">Get in Touch</h3>
          <ul className="mt-5 space-y-4 text-sm">
            {branches.map((branch) => (
              <li key={branch.id} className="flex gap-2">
                <MessageCircle className="mt-0.5 size-4 shrink-0 text-brand-400" />
                <span>
                  <span className="block text-white">{branch.name}</span>
                  <span className="block text-xs text-white/60">{branch.city || 'Location not set'}</span>
                  {branch.messenger_url ? (
                    <a href={branch.messenger_url} target="_blank" rel="noreferrer" className="text-white hover:underline">
                      Messenger
                    </a>
                  ) : (
                    <span className="block text-xs text-white/60">Messenger link is not set yet.</span>
                  )}
                </span>
              </li>
            ))}
            {site?.email && (
              <li className="flex gap-2">
                <Mail className="mt-0.5 size-4 shrink-0 text-brand-400" />
                <a href={`mailto:${site.email}`} className="hover:text-white">{site.email}</a>
              </li>
            )}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-2 py-6 text-xs text-white/50 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} {site?.name ?? 'Moderno Konsepto'}. All rights reserved.</p>
          <p>Modern surfaces, made in the Philippines.</p>
        </div>
      </div>
    </footer>
  )
}
