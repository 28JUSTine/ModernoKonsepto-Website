import { useRef, useState } from 'react'
import { Clock, MapPin, Navigation, Phone } from 'lucide-react'
import { useApi } from '../hooks/useApi'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import PageHeader from '../components/PageHeader'
import { ErrorMessage, Loading } from '../components/Status'

export default function Locate() {
  useDocumentTitle('Store Locator')
  const { data: stores, loading, error } = useApi('/api/stores')
  const [selectedSlug, setSelectedSlug] = useState(null)

  const mapRef = useRef(null)

  const selected = stores?.find((s) => s.slug === selectedSlug) ?? stores?.[0]

  function selectStore(slug) {
    setSelectedSlug(slug)
    if (window.matchMedia('(max-width: 1023px)').matches) {
      mapRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <>
      <PageHeader
        title="Store Locator"
        description="Visit a location to see and feel our materials in person."
        crumbs={[{ label: 'Locate' }]}
      />
      <section className="container-page py-8 sm:py-12">
        {loading ? (
          <Loading />
        ) : error ? (
          <ErrorMessage error={error} />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-[2fr_3fr]">
            <ul className="space-y-3 sm:space-y-4">
              {stores.map((store) => {
                const isSelected = store.slug === selected?.slug
                return (
                  <li
                    key={store.slug}
                    className={`rounded-2xl border p-5 transition sm:p-6 ${
                      isSelected ? 'border-brand-500 bg-brand-50' : 'border-neutral-200 hover:border-brand-500'
                    }`}
                  >
                    <button type="button" onClick={() => selectStore(store.slug)} className="block w-full text-left" aria-pressed={isSelected}>
                      <span className="inline-block rounded-full bg-brand-500 px-2 py-0.5 text-xs font-semibold tracking-widest text-ink uppercase">{store.type}</span>
                      <h2 className="mt-1 text-lg font-medium sm:text-xl">{store.name}</h2>
                      <p className="mt-3 flex gap-2 text-sm text-neutral-600">
                        <MapPin className="mt-0.5 size-4 shrink-0" /> {store.address}, {store.city}
                      </p>
                    </button>
                    {store.phone && (
                      <a href={`tel:${store.phone.replace(/\s/g, '')}`} className="mt-2 flex w-fit gap-2 text-sm text-neutral-600 hover:text-ink hover:underline hover:decoration-brand-500">
                        <Phone className="mt-0.5 size-4 shrink-0" /> {store.phone}
                      </a>
                    )}
                    {store.hours && (
                      <p className="mt-2 flex gap-2 text-sm text-neutral-600">
                        <Clock className="mt-0.5 size-4 shrink-0" /> {store.hours}
                      </p>
                    )}
                  </li>
                )
              })}
            </ul>

            {selected && (
              <div ref={mapRef} className="order-first flex scroll-mt-20 flex-col overflow-hidden rounded-2xl border border-neutral-200 lg:order-none">
                <iframe
                  key={selected.slug}
                  title={`Map of ${selected.name}`}
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(selected.map_query)}&z=16&output=embed`}
                  className="h-64 w-full sm:h-80 lg:h-auto lg:min-h-[420px] lg:flex-1"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
                <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                  <p className="font-medium">{selected.name}</p>
                  <a
                    href={selected.map_url ?? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(selected.map_query)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-primary"
                  >
                    <Navigation className="size-4" /> Get Directions
                  </a>
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </>
  )
}
