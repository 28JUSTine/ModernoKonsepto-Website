import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { useSite } from '../context/SiteContext'
import { useApi } from '../hooks/useApi'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import Hero from '../components/home/Hero'
import WhyChoose from '../components/home/WhyChoose'
import Features from '../components/home/Features'
import CategoryGrid from '../components/home/CategoryGrid'
import TrustedBy from '../components/home/TrustedBy'
import PartnerCTA from '../components/home/PartnerCTA'
import ContactSection from '../components/home/ContactSection'
import ProductCard from '../components/ProductCard'
import SectionHeading from '../components/SectionHeading'
import { ErrorMessage, Loading } from '../components/Status'

export default function Home() {
  useDocumentTitle()
  const { site, categories, loading, error } = useSite()
  const featured = useApi('/api/products?featured=true')

  if (error) return <div className="py-20"><ErrorMessage error={error} /></div>
  if (loading) return <Loading />

  return (
    <>
      <Hero slides={site.hero_slides} />
      <WhyChoose about={site.about} />
      <Features features={site.features} />
      <CategoryGrid categories={categories} />

      <section className="bg-sand">
        <div className="container-page py-14 sm:py-20 lg:py-28">
          <div className="flex items-end justify-between gap-4">
            <SectionHeading align="left" eyebrow="Best Sellers" title="Featured Products" />
            <Link to="/products" className="btn btn-outline shrink-0 px-4 py-2.5 sm:px-6 sm:py-3">
              View All <ArrowRight className="size-4" />
            </Link>
          </div>
          {featured.loading ? (
            <Loading />
          ) : featured.error ? (
            <div className="mt-12"><ErrorMessage error={featured.error} /></div>
          ) : (
            <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:mt-12 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-3">
              {featured.data.map((p) => <ProductCard key={p.slug} product={p} />)}
            </div>
          )}
        </div>
      </section>

      <TrustedBy names={site.trusted_by} />
      <PartnerCTA partner={site.partner} />
      <ContactSection site={site} />
    </>
  )
}
