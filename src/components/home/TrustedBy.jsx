export default function TrustedBy({ names = [] }) {
  if (!names.length) return null
  const loop = [...names, ...names]

  return (
    <section className="border-y border-neutral-200 py-10">
      <p className="text-center text-xs font-semibold tracking-[0.3em] text-neutral-500 uppercase">Trusted Supplier Of</p>
      <div className="mt-6 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
        <ul className="flex w-max animate-marquee gap-16 hover:[animation-play-state:paused]">
          {loop.map((name, i) => (
            <li key={`${name}-${i}`} aria-hidden={i >= names.length} className="text-xl font-semibold whitespace-nowrap text-neutral-400">
              {name}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
