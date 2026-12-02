import { Link } from 'react-router'
import { useState } from 'react'
import OrderToolbar from '../../components/admin/OrderToolbar'
import Pager from '../../components/Pager'
import { ErrorMessage, Loading } from '../../components/Status'
import { useAuth } from '../../context/AuthContext'
import { useApi } from '../../hooks/useApi'
import BrandName from '../../components/BrandName'
import { apiPatch } from '../../lib/api'
import { formatPesos } from '../../lib/money'
import { paymentLabel } from '../../lib/payment'
import { can } from '../../lib/roles'

export default function Orders({ kind = 'order' }) {
  const { user } = useAuth()
  const [page, setPage] = useState(1)
  const [reload, setReload] = useState(0)
  const [balanceError, setBalanceError] = useState('')
  const [savingId, setSavingId] = useState(null)
  const base = kind === 'quotation' ? '/api/admin/quotations' : '/api/admin/orders'
  const orders = useApi(`${base}?page=${page}&reload=${reload}`)
  const canSell = can(user, 'orders.update')
  const canBalance = can(user, 'orders.balance') || can(user, 'orders.update')
  const quotation = kind === 'quotation'

  async function saveBalance(order, value) {
    const typed = value.trim()
    const current = order.balance == null ? '' : String(order.balance)
    if (typed === current) return
    if (typed && (Number(typed) < 0 || Number.isNaN(Number(typed)))) {
      setBalanceError('Enter the balance as a number, or leave it blank.')
      return
    }
    setBalanceError('')
    setSavingId(order.id)
    try {
      await apiPatch(`/api/admin/orders/${order.id}/balance`, { balance: typed === '' ? null : Number(typed) })
      setReload((currentReload) => currentReload + 1)
    } catch (err) {
      setBalanceError(err.message || 'The balance could not be saved.')
    } finally {
      setSavingId(null)
    }
  }

  if (orders.loading && !orders.data) return <Loading />
  if (orders.error) return <ErrorMessage error={orders.error} />

  const rows = orders.data?.items ?? []

  return (
    <div>
      <OrderToolbar />
      {balanceError && <p className="mt-4 text-sm text-red-600">{balanceError}</p>}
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
                {!quotation && <th className="py-3 pr-4 font-medium">Balance</th>}
                <th className="py-3 pr-4 font-medium">Payment status</th>
                {!quotation && canSell && <th className="py-3 font-medium">Documents</th>}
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
                    <td className="py-3 pr-4">
                      {canBalance ? (
                        <input
                          className="input w-32 py-1"
                          type="text"
                          inputMode="decimal"
                          aria-label={`Balance for ${order.order_number}`}
                          defaultValue={order.balance ?? ''}
                          key={`${order.id}-${order.balance ?? 'blank'}-${reload}`}
                          disabled={savingId === order.id}
                          onBlur={(event) => saveBalance(order, event.target.value)}
                        />
                      ) : (
                        order.balance == null ? formatPesos(0) : formatPesos(order.balance)
                      )}
                    </td>
                  )}
                  <td className="py-3 pr-4">{paymentLabel(order.payment_status)}</td>
                  {!quotation && canSell && (
                    <td className="py-3">
                      <a className="underline decoration-brand-500 decoration-2 underline-offset-4" href={`/api/admin/orders/${order.id}/sales-order.pdf`}>Sales order</a>
                      <span className="mx-2 text-neutral-300">/</span>
                      <a className="underline decoration-brand-500 decoration-2 underline-offset-4" href={`/api/admin/orders/${order.id}/delivery-receipt.pdf`}>Receipt</a>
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
