import { Link } from 'react-router'

export default function Logo({ light = false }) {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="XONSEPTO INTERIOR SUPPLIES TRADING home">
      <img src="/brands/mark.png" alt="" className="size-11 rounded-md" />
      <span className="leading-none">
        <span className={`block text-sm font-semibold tracking-[0.16em] ${light ? 'text-white' : 'text-ink'}`}>
          XONSEPTO
        </span>
        <span className={`block text-[0.62rem] font-medium tracking-[0.12em] ${light ? 'text-brand-400' : 'text-ink'}`}>
          INTERIOR SUPPLIES
        </span>
      </span>
    </Link>
  )
}
