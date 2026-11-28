import { useId, useState } from 'react'

export const PRINT_NOTE_LIMIT = 400

export function withNotes(path, notes) {
  const text = notes.trim().slice(0, PRINT_NOTE_LIMIT)
  const join = path.includes('?') ? '&' : '?'
  return `${path}${join}notes=${encodeURIComponent(text)}`
}

const LINK_CLASS = 'underline decoration-brand-500 decoration-2 underline-offset-4'

export default function PrintNotes({ defaultNotes = '', links }) {
  const fieldId = useId()
  const [notes, setNotes] = useState(defaultNotes)

  return (
    <div className="grid max-w-md gap-2">
      <label className="text-sm text-neutral-600" htmlFor={fieldId}>
        Notes on this printout
        <textarea
          id={fieldId}
          className="input mt-1 min-h-16"
          maxLength={PRINT_NOTE_LIMIT}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
        />
      </label>
      <p className="text-sm">
        {links.map((link, index) => (
          <span key={link.href}>
            {index > 0 && <span className="mx-2 text-neutral-300">/</span>}
            <a className={LINK_CLASS} href={withNotes(link.href, notes)}>{link.label}</a>
          </span>
        ))}
      </p>
    </div>
  )
}
