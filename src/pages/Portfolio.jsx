import { useState } from 'react'
import { Link } from 'react-router'
import { MapPin } from 'lucide-react'
import { useApi } from '../hooks/useApi'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import PageHeader from '../components/PageHeader'
import Swatch from '../components/Swatch'
import { ErrorMessage, Loading } from '../components/Status'

export default function Portfolio() {
  useDocumentTitle('Portfolio')
  const projects = useApi('/api/projects')
  const products = useApi('/api/products')
  const [sector, setSector] = useState('All')

  const productNames = Object.fromEntries((products.data ?? []).map((p) => [p.slug, p.name]))
  const sectors = ['All', ...new Set((projects.data ?? []).map((p) => p.sector))]
  const visible = (projects.data ?? []).filter((p) => sector === 'All' || p.sector === sector)

  return (
    <>
      <PageHeader
        title="Portfolio"
        description="A look at homes, offices, and resorts finished with Moderno Konsepto surfaces."
        crumbs={[{ label: 'Portfolio' }]}
      />
      <section className="container-page py-8 sm:py-12">
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          {sectors.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSector(s)}
              className={`shrink-0 rounded-full border px-4 py-2 text-sm transition ${
                s === sector ? 'border-brand-500 bg-brand-500 text-ink' : 'border-neutral-300 hover:border-brand-500 hover:bg-brand-50'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="mt-6 sm:mt-10">
          {projects.loading ? (
            <Loading />
          ) : projects.error ? (
            <ErrorMessage error={projects.error} />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:gap-8 md:grid-cols-2 lg:grid-cols-3">
              {visible.map((project) => (
                <article key={project.id || project.slug} className="overflow-hidden rounded-2xl border border-neutral-200">
                  <Swatch image={project.image} colors={project.swatch} alt={project.title} className="aspect-[4/3]">
                    <span className="absolute top-4 left-4 rounded-full bg-white/90 px-3 py-1 text-xs font-medium">{project.sector}</span>
                  </Swatch>
                  <div className="p-5 sm:p-6">
                    <p className="flex items-center gap-1 text-xs text-neutral-500">
                      <MapPin className="size-3.5" /> {project.location} · {project.year}
                    </p>
                    <h2 className="mt-2 text-xl font-medium">{project.title}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-neutral-600 whitespace-pre-wrap">{project.body || project.summary}</p>
                    <div className="mt-4 grid gap-2">
                      {(project.materials || []).map((material) => (
                        <div key={material.id}>
                          <p className="text-sm font-medium">{material.name}</p>
                          {(material.accessories || []).length > 0 && (
                            <p className="text-xs text-neutral-600">{material.accessories.join(', ')}</p>
                          )}
                        </div>
                      ))}
                      {!project.materials && (project.products || []).map((slug) => (
                        <Link key={slug} to={`/products/${slug}`} className="text-sm underline decoration-brand-500 decoration-2 underline-offset-4">
                          {productNames[slug] ?? slug}
                        </Link>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  )
}
