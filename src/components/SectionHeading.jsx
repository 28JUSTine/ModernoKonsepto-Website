export default function SectionHeading({ eyebrow, title, description, align = 'center', light = false }) {
  const alignment = align === 'center' ? 'mx-auto text-center' : ''

  return (
    <div className={`max-w-2xl ${alignment}`}>
      {eyebrow && (
        <p className="inline-block rounded-full bg-brand-500 px-3 py-1 text-xs font-semibold tracking-[0.25em] text-ink uppercase">
          {eyebrow}
        </p>
      )}
      <h2 className={`mt-2 text-3xl font-medium sm:text-4xl ${light ? 'text-white' : ''}`}>{title}</h2>
      {description && <p className={`mt-4 ${light ? 'text-white/80' : 'text-neutral-600'}`}>{description}</p>}
    </div>
  )
}
