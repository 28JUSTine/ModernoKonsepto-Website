import { brandSrc } from '../lib/brands'

export default function BrandName({ name, empty }) {
  const src = brandSrc(name)
  return (
    <span className="inline-flex items-center gap-2">
      {src && <img src={src} alt="" className="h-8 w-8 object-contain" />}
      <span>{name || empty}</span>
    </span>
  )
}
