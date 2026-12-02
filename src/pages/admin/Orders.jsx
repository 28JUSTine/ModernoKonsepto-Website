import { Link } from 'react-router'
import { useState } from 'react'
import Pager from '../../components/Pager'
import { ErrorMessage, Loading } from '../../components/Status'
import { useAuth } from '../../context/AuthContext'
import { useApi } from '../../hooks/useApi'
import BrandName from '../../components/BrandName'
import { apiPatch } from '../../lib/api'
import { formatPesos } from '../../lib/money'
import { can } from '../../lib/roles'

export default function Orders() {
  const { user } = useAuth()
  const [page, setPage] = useState(1)
  const [reload, setReload] = useState(0)
  const [statusError, setStatusError] = useState('')
  const [savingId, setSavingId] = useState(null)
  const orders = useApi(`/api/admin/orders?page=${page}&reload=${reload}`)
  const canSell = can(user, 'orders.create') || can(user, 'orders.update')
  const canPurchase = can(user, 'orders.purchase')

  async function changeStatus(order, paymentStatus) {
    setStatusError('')
    setSavingId(order.id)
    try {
      await apiPatch(`/api/admin/orders/${order.id}/payment-status`, { payment_status: paymentStatus })
      setReload((current) => current + 1)
    } catch (err) {
      setStatusError(err.message || 'The payment status could not be changed.')
    } finally {
      setSavingId(null)
    }
  }

  if (orders.loading && !orders.data) return <Loading />
  if (orders.error) return <ErrorMessage error={orders.error} />

  const rows = orders.data?.items ?? []

  return (
    <div>
      {canSell && (
        <div className="flex justify-end">
          <Link to="/admin/orders/new" className="btn btn-primary">New order</Link>
        </div>
      )}

      {statusError && <p className="mt-4 text-sm text-red-600">{statusError}</p>}
      {rows.length === 0 && <p className="mt-6 text-neutral-600">No sales orders yet.</p>}

      {rows.length > 0 && (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-neutral-200 text-xs tracking-wider uppercase">
              <tr>
                <th className="py-3 pr-4 font-medium">DR No.</th>
                <th className="py-3 pr-4 font-medium">Buyer</th>
                <th className="py-3 pr-4 font-medium">Page</th>
                <th className="py-3 pr-4 font-medium">Total</th>
                <th className="py-3 pr-4 font-medium">Paid</th>
                <th className="py-3 font-medium">Documents</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((order) => (
                <tr key={order.id} className="border-b border-neutral-100">
                  <td className="py-3 pr-4">
                    <Link to={`/admin/orders/${order.id}`} className="font-medium underline decoration-brand-500 decoration-2 underline-offset-4">
                      {order.order_number}
                    </Link>
                    {canSell && (
                      <Link to={`/admin/orders/${order.id}`} className="ml-3 underline decoration-brand-500 decoration-2 underline-offset-4">
                        Edit
                      </Link>
                    )}
                  </td>
                  <td className="py-3 pr-4">{order.customer_name || order.buyer?.name || 'Customer'}</td>
                  <td className="py-3 pr-4"><BrandName name={order.page_name} empty="Not assigned" /></td>
                  <td className="py-3 pr-4">{formatPesos(order.total)}</td>
                  <td className="py-3 pr-4">
                    {canSell ? (
                      <select
                        className="input py-1"
                        aria-label={`Payment status for ${order.order_number}`}
                        value={order.payment_status === 'paid' ? 'paid' : 'unpaid'}
                        disabled={savingId === order.id}
                        onChange={(event) => changeStatus(order, event.target.value)}
                      >
                        <option value="paid">Paid</option>
                        <option value="unpaid">Not paid</option>
                      </select>
                    ) : (
                      order.payment_status === 'paid' ? 'Paid' : 'Not paid'
                    )}
                  </td>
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
      <Pager page={page} total={orders.data?.total ?? 0} onPage={setPage} />
    </div>
  )
}
