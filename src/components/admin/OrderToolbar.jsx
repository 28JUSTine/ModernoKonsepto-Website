import { Link, useMatch } from 'react-router'
import { useAuth } from '../../context/AuthContext'
import { can } from '../../lib/roles'

const tabClass = (active) =>
  `rounded-full px-4 py-2 text-sm ${active ? 'bg-brand-500 text-ink' : 'hover:bg-brand-100'}`

export default function OrderToolbar() {
  const { user } = useAuth()
  const onQuotations = Boolean(useMatch('/admin/orders/quotations'))
  const seeOrders = can(user, 'orders.view') || can(user, 'orders.purchase')
  const seeQuotations = can(user, 'quotations.view')

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-2">
        {seeOrders && <Link to="/admin/orders" className={tabClass(!onQuotations)}>Orders</Link>}
        {seeQuotations && <Link to="/admin/orders/quotations" className={tabClass(onQuotations)}>Quotations</Link>}
      </div>
      <div className="flex flex-wrap justify-end gap-3">
        {can(user, 'orders.create') && <Link to="/admin/orders/new" className="btn btn-primary">New Order</Link>}
        {can(user, 'quotations.create') && <Link to="/admin/orders/quotations/new" className="btn btn-outline">Create Quotation</Link>}
        {can(user, 'orders.purchase') && <Link to="/admin/orders/purchase" className="btn btn-outline">Generate Purchase Order</Link>}
      </div>
    </div>
  )
}
