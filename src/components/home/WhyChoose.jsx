export default function WhyChoose({ about }) {
  if (!about) return null

  return (
    <section className="container-page grid grid-cols-1 items-center gap-10 py-14 sm:py-20 lg:grid-cols-[2fr_3fr] lg:gap-12 lg:py-28">
      <div className="mx-auto grid aspect-square w-full max-w-[200px] place-items-center rounded-full bg-brand-500 text-ink shadow-xl sm:max-w-xs lg:max-w-sm">
        <div className="text-center">
          <p className="text-5xl font-bold tracking-widest sm:text-7xl">MK</p>
          <p className="mt-2 text-[0.6rem] tracking-[0.4em] text-ink/70 uppercase sm:text-xs sm:tracking-[0.5em]">Moderno Konsepto</p>
        </div>
      </div>
      <div>
        <h2 className="text-3xl font-medium sm:text-4xl">{about.headline}</h2>
        {about.paragraphs.map((p) => (
          <p key={p} className="mt-4 text-base leading-relaxed text-neutral-600 sm:mt-5 sm:text-lg">{p}</p>
        ))}
        <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-neutral-200 pt-6 sm:mt-10 sm:gap-6 sm:pt-8">
          {about.stats.map((s) => (
            <div key={s.label} className="flex flex-col">
              <dt className="text-xs text-neutral-500 sm:text-sm">{s.label}</dt>
              <dd className="order-first w-fit border-b-4 border-brand-500 text-2xl font-semibold text-ink sm:text-3xl">{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
