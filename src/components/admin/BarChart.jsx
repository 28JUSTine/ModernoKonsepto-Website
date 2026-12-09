import { mediaUrl } from '../../lib/api'
import { brandSrc } from '../../lib/brands'

export default function BarChart({ title, rows, valueKey, formatValue }) {
  const values = rows.map((row) => Number(row[valueKey]) || 0)
  const largest = Math.max(...values, 0)

  return (
    <section className="rounded-2xl border border-neutral-200 p-5">
      <h2 className="text-lg font-medium">{title}</h2>
      {rows.length === 0 && <p className="mt-3 text-sm text-neutral-600">Nothing to chart yet.</p>}
      {rows.length > 0 && (
        <ul className="mt-4 grid gap-3">
          {rows.map((row) => {
            const value = Number(row[valueKey]) || 0
            const width = largest === 0 ? 0 : (value / largest) * 100
            return (
              <li key={row.label}>
                <div className="flex justify-between gap-3 text-sm">
                  <span className="flex items-center gap-2">
                    {(row.logo || brandSrc(row.label)) && <img src={row.logo ? mediaUrl(row.logo) : brandSrc(row.label)} alt="" className="h-6 w-6 object-contain" />}
                    <span>{row.label}</span>
                  </span>
                  <span>{formatValue ? formatValue(value) : value}</span>
                </div>
                <div className="mt-1 h-3 rounded-full bg-neutral-100">
                  <div className="h-3 rounded-full bg-brand-500" style={{ width: `${width}%` }} />
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
