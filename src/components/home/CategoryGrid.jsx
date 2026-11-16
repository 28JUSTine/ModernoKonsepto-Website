import { Link } from 'react-router'
import { ArrowUpRight } from 'lucide-react'
import Swatch from '../Swatch'
import SectionHeading from '../SectionHeading'

export default function CategoryGrid({ categories = [] }) {
  return (
    <section className="container-page py-14 sm:py-20 lg:py-28">
      <SectionHeading
        eyebrow="Our Products"
        title="Surfaces for Every Space"
        description="From fluted feature walls to waterproof floors — find the right material for your next project."
      />
      <div className="mt-8 grid grid-cols-2 gap-3 sm:mt-12 sm:gap-6 lg:grid-cols-3">
        {categories.map((c) => (
          <Link key={c.slug} to={`/products?category=${c.slug}`} className="group relative block overflow-hidden rounded-xl sm:rounded-2xl">
            <Swatch image={c.image} colors={c.swatch} alt={c.name} className="aspect-square transition duration-500 group-hover:scale-105 sm:aspect-[4/3]" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-3 text-white sm:p-6">
              <div>
                <h3 className="text-sm leading-snug font-medium sm:text-xl">{c.name}</h3>
                <p className="mt-0.5 text-xs text-white/75 sm:mt-1 sm:text-sm">
                  {c.product_count} {c.product_count === 1 ? 'product' : 'products'}
                </p>
              </div>
              <span className="hidden size-10 shrink-0 place-items-center rounded-full bg-white/15 text-white backdrop-blur transition group-hover:bg-brand-500 group-hover:text-ink sm:grid">
                <ArrowUpRight className="size-5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
