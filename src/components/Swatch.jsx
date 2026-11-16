import { mediaUrl } from '../lib/api'

/**
 * Shows the real image when the backend provides one, otherwise a fluted
 * placeholder built from the item's swatch colors.
 */
export default function Swatch({ image, colors = [], alt = '', className = '', children }) {
  const src = mediaUrl(image)
  const [a = '#b07a52', b = '#8b5a3c', c = '#d4a373'] = colors

  return (
    <div className={`relative overflow-hidden bg-neutral-200 ${className}`}>
      {src ? (
        <img src={src} alt={alt} loading="lazy" className="size-full bg-neutral-100 object-contain" />
      ) : (
        <div
          role="img"
          aria-label={alt}
          className="size-full"
          style={{
            backgroundImage: `linear-gradient(115deg, rgba(255,255,255,.18), rgba(0,0,0,.22)), repeating-linear-gradient(90deg, ${a} 0 22px, ${b} 22px 26px, ${c} 26px 28px)`,
          }}
        />
      )}
      {children}
    </div>
  )
}
