import { NavLink, Outlet } from 'react-router'
import PageHeader from '../../components/PageHeader'
import { useAuth } from '../../context/AuthContext'
import { canOpen, isSuper } from '../../lib/roles'

const tab = ({ isActive }) =>
  `rounded-full px-4 py-2 text-sm ${isActive ? 'bg-brand-500 text-ink' : 'hover:bg-brand-100'}`

export default function AdminLayout() {
  const { user } = useAuth()
  const superAdmin = isSuper(user)
  const sales = canOpen(user, 'sales_order')
  const purchase = canOpen(user, 'purchase_order')
  const accounting = canOpen(user, 'accounting')

  return (
    <>
      <PageHeader
        title="Admin"
        description="Each role opens only its own work. The super admin can open all of it."
        crumbs={[{ label: 'Admin' }]}
      />
      <div className="container-page py-8 sm:py-10">
        <nav className="flex flex-wrap gap-2">
          {superAdmin && <NavLink to="/admin" end className={tab}>Overview</NavLink>}
          {superAdmin && <NavLink to="/admin/accounts" className={tab}>Accounts</NavLink>}
          {superAdmin && <NavLink to="/admin/materials" className={tab}>Materials</NavLink>}
          {superAdmin && <NavLink to="/admin/categories" className={tab}>Categories</NavLink>}
          {superAdmin && <NavLink to="/admin/delivery-fees" className={tab}>Fees</NavLink>}
          {superAdmin && <NavLink to="/admin/payment-modes" className={tab}>Payment modes</NavLink>}
          {superAdmin && <NavLink to="/admin/sales-setup" className={tab}>Pages and delivery</NavLink>}
          {(sales || purchase) && <NavLink to="/admin/orders" className={tab}>Sales orders</NavLink>}
          {accounting && <NavLink to="/admin/reports" className={tab}>Reports</NavLink>}
        </nav>
        <div className="mt-8">
          <Outlet />
        </div>
      </div>
    </>
  )
}
