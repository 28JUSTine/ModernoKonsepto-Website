import { Link } from 'react-router'

export default function Logo({ light = false }) {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="Moderno Konsepto home">
      <img src="/brands/mark.png" alt="" className="size-11 rounded-md" />
      <span className="leading-none">
        <span className={`block text-lg font-semibold tracking-[0.18em] ${light ? 'text-white' : 'text-ink'}`}>
          MODERNO
        </span>
        <span className={`block text-[0.7rem] font-medium tracking-[0.42em] ${light ? 'text-brand-400' : 'text-ink'}`}>
          KONSEPTO
        </span>
      </span>
    </Link>
  )
}
