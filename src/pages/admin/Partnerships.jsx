import { ErrorMessage, Loading } from '../../components/Status'
import { useApi } from '../../hooks/useApi'

function when(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value || ''
  return date.toLocaleString('en-PH', { dateStyle: 'medium', timeStyle: 'short' })
}

export default function Partnerships() {
  const result = useApi('/api/admin/partnerships')

  if (result.loading) return <Loading />
  if (result.error) return <ErrorMessage error={result.error} />

  const rows = result.data ?? []
  if (rows.length === 0) {
    return <p className="text-neutral-600">No partnership applications yet.</p>
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[880px] text-left text-sm">
        <thead className="border-b border-neutral-200 text-xs tracking-wider uppercase">
          <tr>
            <th className="py-3 pr-4 font-medium">Date</th>
            <th className="py-3 pr-4 font-medium">Contact</th>
            <th className="py-3 pr-4 font-medium">Business</th>
            <th className="py-3 pr-4 font-medium">Email</th>
            <th className="py-3 pr-4 font-medium">Phone</th>
            <th className="py-3 pr-4 font-medium">City</th>
            <th className="py-3 pr-4 font-medium">Type</th>
            <th className="py-3 pr-4 font-medium">Message</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-b border-neutral-100 align-top">
              <td className="py-3 pr-4 whitespace-nowrap">{when(row.created_at)}</td>
              <td className="py-3 pr-4">{row.name}</td>
              <td className="py-3 pr-4">{row.business_name}</td>
              <td className="py-3 pr-4">{row.email}</td>
              <td className="py-3 pr-4 whitespace-nowrap">{row.phone}</td>
              <td className="py-3 pr-4">{row.city}</td>
              <td className="py-3 pr-4">{row.business_type}</td>
              <td className="max-w-[16rem] py-3 pr-4 break-words whitespace-normal">{row.message || '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
