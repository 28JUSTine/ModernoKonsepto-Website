import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router'
import PageHeader from '../components/PageHeader'
import { ErrorMessage, Loading } from '../components/Status'
import { useAuth } from '../context/AuthContext'
import { useApi } from '../hooks/useApi'
import BrandName from '../components/BrandName'
import { formatPesos } from '../lib/money'

export default function MyOrders() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  const orders = useApi(user ? '/api/orders' : null)

  useEffect(() => {
    if (!loading && !user) navigate('/login', { state: { from: '/orders' } })
  }, [loading, user, navigate])

  return (
    <>
      <PageHeader title="My orders" description="Orders you placed while logged in." crumbs={[{ label: 'My orders' }]} />
      <section className="container-page py-10">
        {(loading || orders.loading) && <Loading />}
        {orders.error && <ErrorMessage error={orders.error} />}
        {orders.data && orders.data.length === 0 && (
          <p className="text-neutral-600">You have not placed an order yet. Add a product to the cart, then confirm the sales order.</p>
        )}
        {orders.data && orders.data.length > 0 && (
          <div className="grid gap-4">
            {orders.data.map((order) => (
              <article key={order.id} className="rounded-2xl border border-neutral-200 p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="text-lg font-medium">DR No. {order.order_number}</h2>
                  <p className="font-medium">{formatPesos(order.total)}</p>
                </div>
                <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-neutral-600">
                  <BrandName name={order.page_name} empty="Page not assigned yet" />
                  <span>
                    · {order.payment_mode.name}
                    {order.delivery_mode ? ` · ${order.delivery_mode.name}` : ''}
                    {order.address ? ` · ${order.address}` : ''}
                    {order.city ? ` · ${order.city}` : ''}
                    {order.municipality ? ` · ${order.municipality}` : ''}
                  </span>
                </p>
                <ul className="mt-3 text-sm">
                  {order.items.map((item) => (
                    <li key={item.material_id}>
                      {item.quantity} × {item.name}
                      {item.alternate_name ? ` · 2nd choice: ${item.alternate_name}` : ''}
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-sm text-neutral-600">{order.payment_mode.details}</p>
                {order.notes && <p className="mt-3 text-sm">Notes by Buyer: {order.notes}</p>}
                <p className="mt-4 text-sm">
                  <a className="underline decoration-brand-500 decoration-2 underline-offset-4" href={`/api/orders/${order.id}/sales-order.pdf`}>Download sales order</a>
                  <span className="mx-2 text-neutral-300">/</span>
                  <a className="underline decoration-brand-500 decoration-2 underline-offset-4" href={`/api/orders/${order.id}/delivery-receipt.pdf`}>Download delivery receipt</a>
                </p>
              </article>
            ))}
          </div>
        )}
        <p className="mt-8 text-sm">
          <Link to="/products" className="underline decoration-brand-500 decoration-2 underline-offset-4">Browse products</Link>
        </p>
      </section>
    </>
  )
}
