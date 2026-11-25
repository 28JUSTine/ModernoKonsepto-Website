import { Link } from 'react-router'
import { useApi } from '../../hooks/useApi'
import { ErrorMessage, Loading } from '../../components/Status'

export default function AdminHome() {
  const pages = useApi('/api/admin/page-names')
  const modes = useApi('/api/admin/delivery-modes')
  const orders = useApi('/api/admin/orders')
  const buyers = useApi('/api/admin/buyers')

  if (pages.loading || modes.loading || orders.loading || buyers.loading) return <Loading />
  if (pages.error || modes.error || orders.error || buyers.error) {
    return <ErrorMessage error={pages.error || modes.error || orders.error || buyers.error} />
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="rounded-2xl border border-neutral-200 p-5">
        <h2 className="text-lg font-medium">Sales setup</h2>
        <p className="mt-2 text-sm text-neutral-600">The seller chooses one of these pages on each sales order. That name is printed on the delivery receipt.</p>
        <h3 className="mt-4 text-sm font-semibold tracking-wide uppercase">Page names</h3>
        <ul className="mt-2 list-disc pl-5 text-sm">
          {pages.data.map((page) => <li key={page.id}>{page.name}</li>)}
        </ul>
        <h3 className="mt-4 text-sm font-semibold tracking-wide uppercase">Delivery modes</h3>
        <ul className="mt-2 list-disc pl-5 text-sm">
          {modes.data.map((mode) => <li key={mode.id}>{mode.name}</li>)}
        </ul>
        <p className="mt-4 text-sm text-neutral-600">
          {buyers.data.length} buyer {buyers.data.length === 1 ? 'account' : 'accounts'}. {orders.data.length} sales {orders.data.length === 1 ? 'order' : 'orders'}.
        </p>
      </section>
      <section className="rounded-2xl border border-neutral-200 p-5">
        <h2 className="text-lg font-medium">What to edit</h2>
        <ul className="mt-3 space-y-2 text-sm">
          <li><Link to="/admin/materials" className="underline decoration-brand-500 decoration-2 underline-offset-4">Materials</Link> — selling price, cost, and quantity</li>
          <li><Link to="/admin/delivery-fees" className="underline decoration-brand-500 decoration-2 underline-offset-4">Delivery fees</Link> — one fee per municipality</li>
          <li><Link to="/admin/payment-modes" className="underline decoration-brand-500 decoration-2 underline-offset-4">Payment modes</Link> — replace the mock GCash and bank details later</li>
          <li><Link to="/admin/orders" className="underline decoration-brand-500 decoration-2 underline-offset-4">Sales orders</Link> — record a sale and download the receipt or purchase order</li>
          <li><Link to="/admin/reports" className="underline decoration-brand-500 decoration-2 underline-offset-4">Reports</Link> — sales and accounting, with Excel and PDF downloads</li>
        </ul>
      </section>
    </div>
  )
}
