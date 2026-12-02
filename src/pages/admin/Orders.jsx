import { Link } from 'react-router'
import { ErrorMessage, Loading } from '../../components/Status'
import { useAuth } from '../../context/AuthContext'
import { useApi } from '../../hooks/useApi'
import BrandName from '../../components/BrandName'
import { formatPesos } from '../../lib/money'
import { canOpen, isSuper } from '../../lib/roles'

export default function Orders() {
  const { user } = useAuth()
  const orders = useApi('/api/admin/orders')
  const canSell = isSuper(user) || canOpen(user, 'sales_order')
  const canPurchase = isSuper(user) || canOpen(user, 'purchase_order')

  if (orders.loading) return <Loading />
  if (orders.error) return <ErrorMessage error={orders.error} />

  return (
    <div>
      {canSell && (
        <div className="flex justify-end">
          <Link to="/admin/orders/new" className="btn btn-primary">New order</Link>
        </div>
      )}

      {orders.data.length === 0 && <p className="mt-6 text-neutral-600">No sales orders yet.</p>}

      {orders.data.length > 0 && (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-neutral-200 text-xs tracking-wider uppercase">
              <tr>
                <th className="py-3 pr-4 font-medium">DR No.</th>
                <th className="py-3 pr-4 font-medium">Buyer</th>
                <th className="py-3 pr-4 font-medium">Page</th>
                <th className="py-3 pr-4 font-medium">Total</th>
                <th className="py-3 font-medium">Documents</th>
              </tr>
            </thead>
            <tbody>
              {orders.data.map((order) => (
                <tr key={order.id} className="border-b border-neutral-100">
                  <td className="py-3 pr-4">
                    <Link to={`/admin/orders/${order.id}`} className="font-medium underline decoration-brand-500 decoration-2 underline-offset-4">
                      {order.order_number}
                    </Link>
                  </td>
                  <td className="py-3 pr-4">{order.customer_name || order.buyer?.name || 'Customer'}</td>
                  <td className="py-3 pr-4"><BrandName name={order.page_name} empty="Not assigned" /></td>
                  <td className="py-3 pr-4">{formatPesos(order.total)}</td>
                  <td className="py-3">
                    {canSell && (
                      <>
                        <a className="underline decoration-brand-500 decoration-2 underline-offset-4" href={`/api/admin/orders/${order.id}/sales-order.pdf`}>Sales order</a>
                        <span className="mx-2 text-neutral-300">/</span>
                        <a className="underline decoration-brand-500 decoration-2 underline-offset-4" href={`/api/admin/orders/${order.id}/delivery-receipt.pdf`}>Receipt</a>
                      </>
                    )}
                    {canSell && canPurchase && <span className="mx-2 text-neutral-300">/</span>}
                    {canPurchase && (
                      <a className="underline decoration-brand-500 decoration-2 underline-offset-4" href={`/api/admin/orders/${order.id}/purchase-order.pdf`}>Purchase order</a>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
