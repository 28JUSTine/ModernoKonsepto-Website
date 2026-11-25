import { NavLink, Outlet } from 'react-router'
import PageHeader from '../../components/PageHeader'

const tab = ({ isActive }) =>
  `rounded-full px-4 py-2 text-sm ${isActive ? 'bg-brand-500 text-ink' : 'hover:bg-brand-100'}`

export default function AdminLayout() {
  return (
    <>
      <PageHeader
        title="Admin"
        description="Accounts, materials, orders, and reports. Buyers never see costs or reports."
        crumbs={[{ label: 'Admin' }]}
      />
      <div className="container-page py-8 sm:py-10">
        <nav className="flex flex-wrap gap-2">
          <NavLink to="/admin" end className={tab}>Overview</NavLink>
          <NavLink to="/admin/accounts" className={tab}>Accounts</NavLink>
          <NavLink to="/admin/materials" className={tab}>Materials</NavLink>
          <NavLink to="/admin/categories" className={tab}>Categories</NavLink>
          <NavLink to="/admin/delivery-fees" className={tab}>Delivery fees</NavLink>
          <NavLink to="/admin/payment-modes" className={tab}>Payment modes</NavLink>
          <NavLink to="/admin/sales-setup" className={tab}>Pages and delivery</NavLink>
          <NavLink to="/admin/orders" className={tab}>Sales orders</NavLink>
          <NavLink to="/admin/reports" className={tab}>Reports</NavLink>
        </nav>
        <div className="mt-8">
          <Outlet />
        </div>
      </div>
    </>
  )
}
