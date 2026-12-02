import { useState } from 'react'
import { Link } from 'react-router'
import OrderToolbar from '../../components/admin/OrderToolbar'
import Pager from '../../components/Pager'
import { ErrorMessage, Loading } from '../../components/Status'
import { useApi } from '../../hooks/useApi'
import BrandName from '../../components/BrandName'
import { formatPesos } from '../../lib/money'

export default function PurchaseOrders() {
  const [page, setPage] = useState(1)
  const orders = useApi(`/api/admin/orders?page=${page}`)

  if (orders.loading && !orders.data) return <Loading />
  if (orders.error) return <ErrorMessage error={orders.error} />

  const rows = orders.data?.items ?? []

  return (
    <div>
      <OrderToolbar />
      <h2 className="mt-6 text-xl font-medium">Generate Purchase Order</h2>
      {rows.length === 0 && <p className="mt-6 text-neutral-600">No orders yet.</p>}
      {rows.length > 0 && (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-neutral-200 text-xs tracking-wider uppercase">
              <tr>
                <th className="py-3 pr-4 font-medium">DR No.</th>
                <th className="py-3 pr-4 font-medium">Buyer</th>
                <th className="py-3 pr-4 font-medium">Page</th>
                <th className="py-3 pr-4 font-medium">Total</th>
                <th className="py-3 font-medium">Purchase order</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((order) => (
                <tr key={order.id} className="border-b border-neutral-100">
                  <td className="py-3 pr-4">
                    <Link to={`/admin/orders/${order.id}`} className="font-medium underline decoration-brand-500 decoration-2 underline-offset-4">
                      {order.order_number}
                    </Link>
                  </td>
                  <td className="py-3 pr-4">{order.customer_name || 'Customer'}</td>
                  <td className="py-3 pr-4"><BrandName name={order.page_name} empty="Not assigned" /></td>
                  <td className="py-3 pr-4">{formatPesos(order.total)}</td>
                  <td className="py-3">
                    <a className="underline decoration-brand-500 decoration-2 underline-offset-4" href={`/api/admin/orders/${order.id}/purchase-order.pdf`}>Generate</a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pager page={page} total={orders.data?.total ?? 0} onPage={setPage} />
    </div>
  )
}
