import { Navigate, Outlet } from 'react-router'
import { Loading } from '../../components/Status'
import { useAuth } from '../../context/AuthContext'

export default function RequireAdmin() {
  const { user, loading } = useAuth()
  if (loading) return <Loading />
  if (!user) return <Navigate to="/login" replace state={{ from: '/admin' }} />
  if (user.role !== 'admin') {
    return (
      <section className="container-page py-20">
        <h1 className="text-3xl font-medium">Admins only</h1>
        <p className="mt-3 max-w-xl text-neutral-600">Costs, delivery rates, and sales setup stay on the admin account. A buyer account cannot open them.</p>
      </section>
    )
  }
  return <Outlet />
}
