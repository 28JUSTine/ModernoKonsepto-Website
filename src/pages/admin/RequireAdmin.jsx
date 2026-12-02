import { Navigate, Outlet } from 'react-router'
import { Loading } from '../../components/Status'
import { useAuth } from '../../context/AuthContext'
import { isStaff } from '../../lib/roles'

export default function RequireAdmin() {
  const { user, loading } = useAuth()
  if (loading) return <Loading />
  if (!user) return <Navigate to="/login" replace state={{ from: '/admin' }} />
  if (!isStaff(user)) {
    return (
      <section className="container-page py-20">
        <h1 className="text-3xl font-medium">Staff only</h1>
        <p className="mt-3 max-w-xl text-neutral-600">Sales orders, purchase orders, and reports stay on staff accounts. A buyer account cannot open them.</p>
      </section>
    )
  }
  return <Outlet />
}
