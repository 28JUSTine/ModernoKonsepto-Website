import { Link } from 'react-router'
import { useApi } from '../../hooks/useApi'
import { ErrorMessage, Loading } from '../../components/Status'

export default function AdminHome() {
  const pages = useApi('/api/admin/page-names')
  const modes = useApi('/api/admin/delivery-modes')
  const summary = useApi('/api/admin/orders')

  if (pages.loading || modes.loading || summary.loading) return <Loading />
  if (pages.error || modes.error || summary.error) return <ErrorMessage error={pages.error || modes.error || summary.error} />

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="rounded-2xl border border-neutral-200 p-5">
        <h2 className="text-lg font-medium">Sales setup</h2>
        <p className="mt-2 text-sm text-neutral-600">These lists are stored in the database. The sales order form in the next phase will use them.</p>
        <h3 className="mt-4 text-sm font-semibold tracking-wide uppercase">Page names</h3>
        <ul className="mt-2 list-disc pl-5 text-sm">
          {pages.data.map((page) => <li key={page.id}>{page.name}</li>)}
        </ul>
        <h3 className="mt-4 text-sm font-semibold tracking-wide uppercase">Delivery modes</h3>
        <ul className="mt-2 list-disc pl-5 text-sm">
          {modes.data.map((mode) => <li key={mode.id}>{mode.name}</li>)}
        </ul>
        <p className="mt-4 text-sm text-neutral-600">
          {summary.data.buyer_count} buyer {summary.data.buyer_count === 1 ? 'account' : 'accounts'}. {summary.data.order_count} sales {summary.data.order_count === 1 ? 'order' : 'orders'}.
        </p>
      </section>
      <section className="rounded-2xl border border-neutral-200 p-5">
        <h2 className="text-lg font-medium">What to edit</h2>
        <ul className="mt-3 space-y-2 text-sm">
          <li><Link to="/admin/materials" className="underline decoration-brand-500 decoration-2 underline-offset-4">Materials</Link> — selling price, cost, and quantity</li>
          <li><Link to="/admin/delivery-fees" className="underline decoration-brand-500 decoration-2 underline-offset-4">Delivery fees</Link> — one fee per municipality</li>
          <li><Link to="/admin/payment-modes" className="underline decoration-brand-500 decoration-2 underline-offset-4">Payment modes</Link> — replace the mock GCash and bank details later</li>
        </ul>
      </section>
    </div>
  )
}
