import { Link } from 'react-router'
import { useState } from 'react'
import OrderToolbar from '../../components/admin/OrderToolbar'
import Pager from '../../components/Pager'
import { ErrorMessage, Loading } from '../../components/Status'
import { useAuth } from '../../context/AuthContext'
import { useApi } from '../../hooks/useApi'
import BrandName from '../../components/BrandName'
import { formatPesos } from '../../lib/money'
import { paymentLabel } from '../../lib/payment'
import { can } from '../../lib/roles'

export default function Orders({ kind = 'order' }) {
  const { user } = useAuth()
  const [page, setPage] = useState(1)
  const base = kind === 'quotation' ? '/api/admin/quotations' : '/api/admin/orders'
  const orders = useApi(`${base}?page=${page}`)
  const canSell = can(user, 'orders.update')
  const canPrintQuote = can(user, 'quotations.view')
  const quotation = kind === 'quotation'

  if (orders.loading && !orders.data) return <Loading />
  if (orders.error) return <ErrorMessage error={orders.error} />

  const rows = orders.data?.items ?? []

  return (
    <div>
      <OrderToolbar />
      {rows.length === 0 && (
        <p className="mt-6 text-neutral-600">{quotation ? 'No quotations yet.' : 'No orders yet.'}</p>
      )}
      {rows.length > 0 && (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-neutral-200 text-xs tracking-wider uppercase">
              <tr>
                <th className="py-3 pr-4 font-medium">{quotation ? 'Quote No.' : 'DR No.'}</th>
                <th className="py-3 pr-4 font-medium">Buyer</th>
                <th className="py-3 pr-4 font-medium">Page</th>
                <th className="py-3 pr-4 font-medium">Total</th>
                {!quotation && <th className="py-3 pr-4 font-medium">Paid amount</th>}
                {!quotation && <th className="py-3 pr-4 font-medium">Balance</th>}
                {!quotation && <th className="py-3 pr-4 font-medium">Payment status</th>}
                {!quotation && <th className="py-3 pr-4 font-medium">Status</th>}
                {((!quotation && canSell) || (quotation && canPrintQuote)) && <th className="py-3 font-medium">Documents</th>}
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
                  <td className="py-3 pr-4">{order.customer_name || order.buyer?.name || 'Customer'}</td>
                  <td className="py-3 pr-4"><BrandName name={order.page_name} empty="Not assigned" /></td>
                  <td className="py-3 pr-4">{formatPesos(order.total)}</td>
                  {!quotation && (
                    <td className="py-3 pr-4">{order.paid_amount == null ? '—' : formatPesos(order.paid_amount)}</td>
                  )}
                  {!quotation && (
                    <td className="py-3 pr-4">{order.balance == null ? formatPesos(0) : formatPesos(order.balance)}</td>
                  )}
                  {!quotation && <td className="py-3 pr-4">{paymentLabel(order.payment_status)}</td>}
                  {!quotation && (
                    <td className="py-3 pr-4">
                      {order.fulfillment_status === 'complete' ? 'Complete' : order.fulfillment_status === 'cancelled' ? 'Cancelled' : 'Ongoing'}
                    </td>
                  )}
                  {!quotation && canSell && (
                    <td className="py-3">
                      <span className="flex flex-wrap gap-x-2 gap-y-1">
                        <a className="underline decoration-brand-500 decoration-2 underline-offset-4" href={`/api/admin/orders/${order.id}/sales-order.pdf`}>Sales order</a>
                        <span className="text-neutral-300">/</span>
                        <a className="underline decoration-brand-500 decoration-2 underline-offset-4" href={`/api/admin/orders/${order.id}/delivery-receipt.pdf`}>Receipt</a>
                        {order.payment_updates?.length > 0 && (
                          <>
                            <span className="text-neutral-300">/</span>
                            <a className="underline decoration-brand-500 decoration-2 underline-offset-4" href={`/api/admin/orders/${order.id}/updated-receipt.pdf`}>Updated receipt</a>
                          </>
                        )}
                      </span>
                    </td>
                  )}
                  {quotation && canPrintQuote && (
                    <td className="py-3">
                      <a className="underline decoration-brand-500 decoration-2 underline-offset-4" href={`/api/admin/quotations/${order.id}/quotation.pdf`}>Quotation</a>
                    </td>
                  )}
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
