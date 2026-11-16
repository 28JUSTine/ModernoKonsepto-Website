import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import Swatch from '../Swatch'

const AUTOPLAY_MS = 6000

export default function Hero({ slides = [] }) {
  const [index, setIndex] = useState(0)
  const count = slides.length

  useEffect(() => {
    if (count < 2) return
    const timer = setInterval(() => setIndex((i) => (i + 1) % count), AUTOPLAY_MS)
    return () => clearInterval(timer)
  }, [count, index])

  if (!count) return <div className="h-[520px] bg-sand" />

  const go = (delta) => setIndex((i) => (i + delta + count) % count)

  return (
    <section className="relative overflow-hidden bg-sand" aria-roledescription="carousel">
      {/* Slides share one grid cell so the hero keeps the tallest slide's height and content below never jumps. */}
      <div className="grid">
        {slides.map((slide, i) => (
          <div
            key={slide.title}
            className={`[grid-area:1/1] transition-opacity ${
              i === index ? 'opacity-100 delay-200 duration-500' : 'pointer-events-none opacity-0 duration-200'
            }`}
            inert={i !== index}
          >
            <div className="container-page grid grid-cols-1 items-center gap-8 pt-6 pb-24 sm:pt-10 lg:min-h-[560px] lg:grid-cols-2 lg:gap-10 lg:pt-16">
              <div className="relative z-10">
                <p className="inline-block rounded-full bg-brand-500 px-3 py-1 text-xs font-semibold tracking-[0.25em] text-ink uppercase sm:tracking-[0.3em]">{slide.eyebrow}</p>
                <h1 className="mt-3 text-4xl leading-[1.05] font-bold text-ink uppercase sm:mt-4 sm:text-5xl lg:text-[3.5rem] xl:text-6xl">
                  {slide.title}
                </h1>
                <p className="mt-4 max-w-md text-base text-neutral-600 sm:mt-5 sm:text-lg">{slide.subtitle}</p>
                <div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap">
                  <Link to={slide.cta.to} className="btn btn-primary">
                    {slide.cta.label} <ArrowRight className="size-4" />
                  </Link>
                  <Link to="/quotation" className="btn btn-outline">
                    Get a Quote
                  </Link>
                </div>
              </div>
              <div className="relative order-first h-48 sm:h-56 lg:order-none lg:h-[420px]">
                <div className="absolute -right-24 -bottom-24 hidden size-80 rounded-full bg-brand-300/70 lg:block" />
                <div className="absolute inset-0 lg:left-12">
                  <Swatch colors={slide.swatch} alt={slide.eyebrow} className="size-full rounded-2xl shadow-xl lg:shadow-2xl" />
                </div>
                <div className="absolute bottom-10 left-0 hidden h-40 w-56 lg:block">
                  <Swatch colors={[...slide.swatch].reverse()} alt="" className="size-full rounded-xl border-4 border-white shadow-xl" />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {count > 1 && (
        <div className="container-page absolute inset-x-0 bottom-6 z-10 flex items-center gap-3">
          <button type="button" onClick={() => go(-1)} className="grid size-9 place-items-center rounded-full bg-white shadow hover:bg-brand-100" aria-label="Previous slide">
            <ChevronLeft className="size-4" />
          </button>
          {slides.map((slide, i) => (
            <button
              key={slide.title}
              type="button"
              onClick={() => setIndex(i)}
              className={`h-1.5 rounded-full transition-all ${i === index ? 'w-8 bg-brand-500' : 'w-4 bg-neutral-300'}`}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
          <button type="button" onClick={() => go(1)} className="grid size-9 place-items-center rounded-full bg-white shadow hover:bg-brand-100" aria-label="Next slide">
            <ChevronRight className="size-4" />
          </button>
        </div>
      )}
    </section>
  )
}
