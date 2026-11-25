import { Link } from 'react-router'
import BarChart from '../../components/admin/BarChart'
import { ErrorMessage, Loading } from '../../components/Status'
import { useApi } from '../../hooks/useApi'
import { formatPesos } from '../../lib/money'

function Stat({ to, label, value }) {
  return (
    <Link to={to} className="rounded-2xl border border-neutral-200 p-5 hover:border-brand-500">
      <p className="text-sm text-neutral-600">{label}</p>
      <p className="mt-2 text-3xl font-medium">{value}</p>
    </Link>
  )
}

export default function AdminHome() {
  const overview = useApi('/api/admin/overview')

  if (overview.loading) return <Loading />
  if (overview.error) return <ErrorMessage error={overview.error} />

  const data = overview.data
  const accountRows = [
    { label: 'Admins', count: data.accounts.admin },
    { label: 'Buyers', count: data.accounts.buyer },
  ]

  return (
    <div className="grid gap-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat to="/admin/accounts" label="Accounts" value={data.accounts.admin + data.accounts.buyer} />
        <Stat to="/admin/materials" label="Materials" value={data.material_count} />
        <Stat to="/admin/orders" label="Sales orders" value={data.order_count} />
        <Stat to="/admin/reports" label="Sales total" value={formatPesos(data.sales_total)} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <BarChart title="Sales by month" rows={data.sales_by_month} valueKey="total" formatValue={formatPesos} />
        <BarChart title="Orders by page" rows={data.orders_by_page} valueKey="orders" />
        <BarChart title="Orders by payment" rows={data.orders_by_payment} valueKey="orders" />
        <BarChart title="Accounts" rows={accountRows} valueKey="count" />
        <BarChart title="Materials by category" rows={data.materials_by_category} valueKey="count" />
      </div>

      <section className="rounded-2xl border border-neutral-200 p-5">
        <h2 className="text-lg font-medium">Open a section</h2>
        <ul className="mt-3 space-y-2 text-sm">
          <li><Link to="/admin/accounts" className="underline decoration-brand-500 decoration-2 underline-offset-4">Accounts</Link> — names, contact details, and roles</li>
          <li><Link to="/admin/materials" className="underline decoration-brand-500 decoration-2 underline-offset-4">Materials</Link> — selling price, cost, and quantity</li>
          <li><Link to="/admin/categories" className="underline decoration-brand-500 decoration-2 underline-offset-4">Categories</Link> — {data.category_count} product groups</li>
          <li><Link to="/admin/delivery-fees" className="underline decoration-brand-500 decoration-2 underline-offset-4">Delivery fees</Link> — {data.delivery_fee_count} {data.delivery_fee_count === 1 ? 'municipality' : 'municipalities'}</li>
          <li><Link to="/admin/payment-modes" className="underline decoration-brand-500 decoration-2 underline-offset-4">Payment modes</Link> — names and payment instructions</li>
          <li><Link to="/admin/sales-setup" className="underline decoration-brand-500 decoration-2 underline-offset-4">Pages and delivery</Link> — the choices on an order</li>
          <li><Link to="/admin/orders" className="underline decoration-brand-500 decoration-2 underline-offset-4">Sales orders</Link> — record a sale and download the receipt or purchase order</li>
          <li><Link to="/admin/reports" className="underline decoration-brand-500 decoration-2 underline-offset-4">Reports</Link> — sales and accounting, with Excel and PDF downloads</li>
        </ul>
      </section>
    </div>
  )
}
