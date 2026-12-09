import { mediaUrl } from '../lib/api'
import { brandSrc } from '../lib/brands'

export default function PagePicker({ id, pages, value, onChange, disabled = false }) {
  if (!pages.length) {
    return <p className="text-sm text-neutral-600">No pages have been added yet.</p>
  }

  return (
    <div id={id} className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {pages.map((page) => {
        const selected = String(page.id) === String(value)
        const src = page.logo_url ? mediaUrl(page.logo_url) : brandSrc(page.name)
        return (
          <button
            key={page.id}
            type="button"
            aria-pressed={selected}
            disabled={disabled}
            onClick={() => onChange(String(page.id))}
            className={`flex min-w-0 flex-col items-center gap-2 rounded-xl border p-3 text-center ${
              selected ? 'border-ink bg-brand-100' : 'border-neutral-200 bg-white hover:border-neutral-400'
            }`}
          >
            {src && <img src={src} alt="" className="h-16 w-16 object-contain" />}
            <span className="text-sm font-medium">{page.name}</span>
          </button>
        )
      })}
    </div>
  )
}
