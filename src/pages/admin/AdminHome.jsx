import { Link } from 'react-router'
import BarChart from '../../components/admin/BarChart'
import WelcomeBanner from '../../components/admin/WelcomeBanner'
import { ErrorMessage, Loading } from '../../components/Status'
import { useAuth } from '../../context/AuthContext'
import { useApi } from '../../hooks/useApi'
import { formatPesos } from '../../lib/money'
import { isSuper, roleLabel } from '../../lib/roles'

function Stat({ to, label, value }) {
  return (
    <Link to={to} className="rounded-2xl border border-neutral-200 p-5 hover:border-brand-500">
      <p className="text-sm text-neutral-600">{label}</p>
      <p className="mt-2 text-3xl font-medium">{value}</p>
    </Link>
  )
}

export default function AdminHome() {
  const { user } = useAuth()
  const title = user?.role_name || roleLabel(user?.role)

  return (
    <div className="grid gap-6">
      <WelcomeBanner title={title} />
      {isSuper(user) ? <Overview /> : <RoleOverview />}
    </div>
  )
}

function RoleOverview() {
  const overview = useApi('/api/admin/overview')

  if (overview.loading) return <Loading />
  if (overview.error) return <ErrorMessage error={overview.error} />

  const cards = overview.data?.cards ?? []
  const charts = overview.data?.charts ?? []
  if (cards.length === 0 && charts.length === 0) {
    return <p className="text-neutral-600">Nothing is assigned to this role yet.</p>
  }

  return (
    <div className="grid gap-6">
      {cards.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {cards.map((card) => (
            <Stat
              key={card.label}
              to={card.to}
              label={card.label}
              value={card.money ? formatPesos(card.value) : card.value}
            />
          ))}
        </div>
      )}
      {charts.length > 0 && (
        <div className="grid gap-6 lg:grid-cols-2">
          {charts.map((chart) => (
            <BarChart
              key={chart.title}
              title={chart.title}
              rows={chart.rows}
              valueKey={chart.value_key}
              formatValue={chart.money ? formatPesos : undefined}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function Overview() {
  const overview = useApi('/api/admin/overview')

  if (overview.loading) return <Loading />
  if (overview.error) return <ErrorMessage error={overview.error} />

  const data = overview.data

  return (
    <div className="grid gap-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Stat to="/admin/orders" label="Sales today" value={formatPesos(data.sales_today)} />
        <Stat to="/admin/reports" label="Sales total" value={formatPesos(data.sales_total)} />
        <Stat to="/admin/orders" label="Sales orders" value={data.order_count} />
        <Stat to="/admin/accounts" label="Accounts" value={data.accounts.admin + data.accounts.buyer} />
        <Stat to="/admin/materials" label="Materials" value={data.material_count} />
        <Stat to="/admin/partnerships" label="Partnerships" value={data.partnership_count ?? 0} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <BarChart title="Sales by month" rows={data.sales_by_month} valueKey="total" formatValue={formatPesos} />
        <BarChart title="Orders by page" rows={data.orders_by_page} valueKey="orders" />
        <BarChart title="Orders by payment" rows={data.orders_by_payment} valueKey="orders" />
      </div>
    </div>
  )
}
