import { NavLink, Outlet } from 'react-router'
import { useAuth } from '../../context/AuthContext'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { can, isSuper } from '../../lib/roles'

const tab = ({ isActive }) =>
  `rounded-full px-4 py-2 text-sm ${isActive ? 'bg-brand-500 text-ink' : 'hover:bg-brand-100'}`

export default function AdminLayout() {
  const { user } = useAuth()
  const superAdmin = isSuper(user)
  useDocumentTitle('Admin')

  return (
    <>
      <div className="container-page py-8 sm:py-10">
        <nav className="flex flex-wrap gap-2">
          <NavLink to="/admin" end className={tab}>Overview</NavLink>
          {can(user, 'accounts.view') && <NavLink to="/admin/accounts" className={tab}>Accounts</NavLink>}
          {can(user, 'materials.view') && <NavLink to="/admin/materials" className={tab}>Materials</NavLink>}
          {can(user, 'categories.view') && <NavLink to="/admin/categories" className={tab}>Categories</NavLink>}
          {can(user, 'fees.view') && <NavLink to="/admin/delivery-fees" className={tab}>Fees</NavLink>}
          {can(user, 'payments.view') && <NavLink to="/admin/payment-modes" className={tab}>Payment modes</NavLink>}
          {can(user, 'pages.view') && <NavLink to="/admin/sales-setup" className={tab}>Pages and delivery</NavLink>}
          {(can(user, 'orders.view') || can(user, 'quotations.view') || can(user, 'orders.purchase')) && (
            <NavLink to="/admin/orders" className={tab}>Orders</NavLink>
          )}
          {can(user, 'reports.view') && <NavLink to="/admin/reports" className={tab}>Reports</NavLink>}
          {can(user, 'partnerships.view') && <NavLink to="/admin/partnerships" className={tab}>Partnerships</NavLink>}
          {can(user, 'portfolio.update') && <NavLink to="/admin/portfolio" className={tab}>Portfolio</NavLink>}
          {superAdmin && <NavLink to="/admin/roles" className={tab}>Roles</NavLink>}
        </nav>
        <div className="mt-8">
          <Outlet />
        </div>
      </div>
    </>
  )
}
