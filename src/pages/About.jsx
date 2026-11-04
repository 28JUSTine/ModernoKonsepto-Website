import { useSite } from '../context/SiteContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import PageHeader from '../components/PageHeader'
import WhyChoose from '../components/home/WhyChoose'
import Features from '../components/home/Features'
import PartnerCTA from '../components/home/PartnerCTA'
import { ErrorMessage, Loading } from '../components/Status'

export default function About() {
  useDocumentTitle('About Us')
  const { site, loading, error } = useSite()

  if (error) return <div className="py-20"><ErrorMessage error={error} /></div>
  if (loading) return <Loading />

  return (
    <>
      <PageHeader title="About Us" description={site.tagline} crumbs={[{ label: 'About' }]} />
      <WhyChoose about={site.about} />
      <Features features={site.features} />
      <PartnerCTA partner={site.partner} />
    </>
  )
}
