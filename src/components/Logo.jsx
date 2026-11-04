import { Link } from 'react-router'

export default function Logo({ light = false }) {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="Moderno Konsepto home">
      <span className="grid size-11 place-items-center rounded-full bg-brand-600 text-sm font-bold tracking-wider text-white">
        MK
      </span>
      <span className="leading-none">
        <span className={`block text-lg font-semibold tracking-[0.18em] ${light ? 'text-white' : 'text-ink'}`}>
          MODERNO
        </span>
        <span className="block text-[0.7rem] font-medium tracking-[0.42em] text-brand-500">KONSEPTO</span>
      </span>
    </Link>
  )
}
