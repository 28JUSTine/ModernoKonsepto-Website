import { useEffect, useState } from 'react'

function initials(label) {
  const parts = String(label || '').split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'MK'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return parts.slice(0, 2).map((part) => part[0]).join('').toUpperCase()
}

function greetingFor(date) {
  const hour = date.getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

export default function WelcomeBanner({ title }) {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const dateLabel = now.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
  const timeLabel = now.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
  })

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-neutral-200 bg-white p-5">
      <div className="flex items-center gap-4">
        <div className="grid h-14 w-14 place-items-center rounded-2xl bg-ink text-sm font-medium text-white">
          {initials(title)}
        </div>
        <div>
          <p className="inline-block rounded-full bg-brand-100 px-3 py-1 text-xs">{greetingFor(now)}</p>
          <h2 className="mt-2 text-2xl font-medium">Welcome, {title}</h2>
        </div>
      </div>
      <div className="rounded-2xl border border-neutral-200 px-4 py-3 text-sm">
        <p>{dateLabel}</p>
        <p className="mt-1 text-neutral-600">{timeLabel}</p>
      </div>
    </div>
  )
}
