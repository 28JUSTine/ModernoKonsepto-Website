import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { ErrorMessage, Loading } from '../../components/Status'
import Popup from '../../components/Popup'
import { useAuth } from '../../context/AuthContext'
import { useApi } from '../../hooks/useApi'
import BrandName from '../../components/BrandName'
import { formatPesos } from '../../lib/money'
import { paymentLabel } from '../../lib/payment'
import { can } from '../../lib/roles'
import { apiPatch } from '../../lib/api'
import OrderForm from './OrderForm'
import { OrderHistory, OrderStatus, ReturnForm, UpdateForm } from './OrderProgress'

const SCOPE_LABELS = {
  materials: 'Materials',
  delivery: 'Delivery',
  order: 'Whole order',
}

function Row({ label, value }) {
  return (
    <div>
      <dt className="text-neutral-600">{label}</dt>
      <dd className="mt-1">{value || '-'}</dd>
    </div>
  )
}

function PrintLink({ href, children }) {
  return (
    <a className="underline decoration-brand-500 decoration-2 underline-offset-4" href={href}>{children}</a>
  )
}

export default function OrderView() {
  const { id } = useParams()
  const { user } = useAuth()
  const [reload, setReload] = useState(0)
  const [dialog, setDialog] = useState('')
  const order = useApi(`/api/admin/orders/${id}?reload=${reload}`)

  if (order.loading) return <Loading />
  if (order.error) return <ErrorMessage error={order.error} />

  const data = order.data
  const quotation = data.kind === 'quotation'
  const closed = Boolean(data.closed)
  const canChange = (quotation ? can(user, 'quotations.update') : can(user, 'orders.update')) && !closed
  const canPrint = quotation ? can(user, 'quotations.view') : can(user, 'orders.update')
  const canUpdatePayment = can(user, 'orders.balance') || can(user, 'orders.update')
  const updates = data.payment_updates || []
  const workingItems = data.working?.items || []
  const added = workingItems.filter((line) => !data.items.some((item) => item.material_id === line.material_id))
  const back = quotation ? '/admin/orders/quotations' : '/admin/orders'
  const numberLabel = quotation ? 'Quote No.' : 'DR No.'

  function refresh() {
    setDialog('')
    setReload((current) => current + 1)
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="flex flex-wrap items-start justify-between gap-3 lg:col-start-1">
        <div className="grid gap-2">
          <h2 className="text-xl font-medium">{numberLabel} {data.order_number}</h2>
          {canPrint && (
            <p className="flex flex-wrap gap-x-2 gap-y-1 text-sm">
              {quotation ? (
                <PrintLink href={`/api/admin/quotations/${id}/quotation.pdf`}>Print quotation</PrintLink>
              ) : (
                <>
                  <PrintLink href={`/api/admin/orders/${id}/sales-order.pdf`}>Sales order</PrintLink>
                  <span className="text-neutral-300">/</span>
                  <PrintLink href={`/api/admin/orders/${id}/delivery-receipt.pdf`}>Delivery receipt</PrintLink>
                  {updates.length > 0 && (
                    <>
                      <span className="text-neutral-300">/</span>
                      <PrintLink href={`/api/admin/orders/${id}/updated-receipt.pdf`}>Print Updated Receipt</PrintLink>
                    </>
                  )}
                  <span className="text-neutral-300">/</span>
                  <PrintLink href={`/api/admin/orders/${id}/updated-order.pdf`}>Print Updated Order</PrintLink>
                  <span className="text-neutral-300">/</span>
                  <PrintLink href={`/api/admin/orders/${id}/history-order.pdf`}>Print History Order</PrintLink>
                </>
              )}
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {canChange && (
            <button type="button" className="btn btn-primary" onClick={() => setDialog('edit')}>Edit</button>
          )}
          {!quotation && canChange && (
            <>
              <button type="button" className="btn btn-outline" onClick={() => setDialog('update')}>Update</button>
              <button type="button" className="btn btn-outline" onClick={() => setDialog('return')}>Return</button>
              <button type="button" className="btn btn-outline" onClick={() => setDialog('cancel')}>Cancel</button>
            </>
          )}
          {!quotation && (
            <OrderStatus order={data} orderId={id} onSaved={() => setReload((current) => current + 1)} canEdit={can(user, 'orders.update') && !closed} />
          )}
          <Link to={back} className="text-sm underline decoration-brand-500 decoration-2 underline-offset-4">
            {quotation ? 'Back to quotations' : 'Back to orders'}
          </Link>
        </div>
      </div>

      {!quotation && (
        <aside className="lg:sticky lg:top-4 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <OrderHistory order={data} />
        </aside>
      )}

      <div className="grid gap-6 lg:col-start-1">
        <section className="overflow-hidden rounded-2xl border-2 border-ink">
          <div className="bg-brand-500 px-4 py-3">
            <h3 className="text-lg font-medium">Materials</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-neutral-200 text-xs tracking-wider uppercase">
                <tr>
                  <th className="px-4 py-3 font-medium">Material</th>
                  <th className="px-4 py-3 font-medium">Warehouse</th>
                  <th className="px-4 py-3 font-medium">Internal code</th>
                  <th className="px-4 py-3 font-medium">Qty</th>
                  {!quotation && <th className="px-4 py-3 font-medium">Updated qty</th>}
                  <th className="px-4 py-3 text-right font-medium">Unit price</th>
                  <th className="px-4 py-3 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((item) => {
                  const updated = workingItems.find((line) => line.material_id === item.material_id)
                  const updatedQty = updated && updated.quantity !== item.quantity ? updated.quantity : '—'
                  return (
                    <tr key={item.material_id} className="border-b border-neutral-100">
                      <td className="px-4 py-3 font-medium">{item.name}</td>
                      <td className="px-4 py-3">{item.warehouse || '—'}</td>
                      <td className="px-4 py-3">{item.internal_code || '—'}</td>
                      <td className="px-4 py-3">{item.quantity}</td>
                      {!quotation && <td className="px-4 py-3">{updatedQty}</td>}
                      <td className="px-4 py-3 text-right">{formatPesos(item.unit_price)}</td>
                      <td className="px-4 py-3 text-right">{formatPesos(item.line_total)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>

        {added.length > 0 && (
          <p className="text-sm">
            Added on an update: {added.map((line) => `${line.name} x ${line.quantity}`).join(', ')}
          </p>
        )}

        <div className="ml-auto flex w-fit flex-wrap justify-end gap-x-12 gap-y-2 text-sm">
          <div className="grid gap-1">
            <p>Assistance fee: {formatPesos(data.assistance_fee)}</p>
            <p>Items: {formatPesos(data.goods_total)}</p>
            <p>Delivery fee: {formatPesos(data.delivery_fee)}</p>
          </div>
          <div className="grid gap-1">
            <p>Discount: {formatPesos(data.discount_amount)}</p>
            <p className="font-medium">Net total: {formatPesos(data.total)}</p>
            <p>Paid amount: {data.paid_amount == null ? '—' : formatPesos(data.paid_amount)}</p>
            <p>
              {Number(data.balance) > 0 ? 'Balance To Pay' : 'Balance'}: {data.balance == null ? formatPesos(0) : formatPesos(data.balance)}
            </p>
            {!quotation && <p>Payment status: {paymentLabel(data.payment_status)}</p>}
            {updates.map((update) => (
              <p key={update.id}>Payment update: {formatPesos(update.amount)}</p>
            ))}
          </div>
        </div>

        <dl className="grid gap-4 text-sm sm:grid-cols-2">
          <Row label="Customer" value={data.customer_name} />
          <Row label="Buyer Account/Email" value={data.buyer_account} />
          <Row label="Contact number" value={data.contact_number} />
          <Row label="City" value={data.city} />
          <Row label="Address" value={data.address} />
          <Row label="Page" value={<BrandName name={data.page_name} empty="Not assigned" />} />
          <Row label="Payment method" value={data.payment_mode?.name} />
          <Row label="Delivery" value={data.delivery_mode?.name} />
          <Row label="Municipality" value={data.municipality} />
          <Row label="Discount applies to" value={SCOPE_LABELS[data.discount_scope] || 'Whole order'} />
          {!quotation && <Row label="Payment status" value={paymentLabel(data.payment_status)} />}
        </dl>

        {data.admin_notes && (
          <div className="text-sm">
            <p className="text-neutral-600">Notes</p>
            <p className="mt-1 whitespace-pre-wrap">{data.admin_notes}</p>
          </div>
        )}
      </div>

      {dialog === 'edit' && (
        <Popup title={quotation ? 'Edit quotation' : 'Edit'} onClose={() => setDialog('')}>
          <OrderForm embedded onSaved={refresh} />
        </Popup>
      )}
      {dialog === 'return' && (
        <Popup title="Return / exchange" onClose={() => setDialog('')}>
          <ReturnForm order={data} orderId={id} onSaved={refresh} />
        </Popup>
      )}
      {dialog === 'update' && (
        <Popup title="Update order" onClose={() => setDialog('')}>
          <UpdateForm order={data} orderId={id} onSaved={refresh} canPay={canUpdatePayment} />
        </Popup>
      )}
      {dialog === 'cancel' && (
        <Popup title="Cancel order" onClose={() => setDialog('')}>
          <CancelPrompt orderId={id} onSaved={refresh} onClose={() => setDialog('')} />
        </Popup>
      )}
    </div>
  )
}

function CancelPrompt({ orderId, onSaved, onClose }) {
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function cancel() {
    setError('')
    setSaving(true)
    try {
      await apiPatch(`/api/admin/orders/${orderId}/fulfillment`, { fulfillment_status: 'cancelled' })
      onSaved()
    } catch (err) {
      setError(err.message || 'The order could not be cancelled.')
      setSaving(false)
    }
  }

  return (
    <div className="grid gap-4 text-sm">
      <p>This marks the DR cancelled and closed. It can no longer be edited.</p>
      {error && <p className="text-red-600">{error}</p>}
      <div className="flex gap-3">
        <button type="button" className="btn btn-primary" disabled={saving} onClick={cancel}>
          {saving ? 'Saving…' : 'Cancel order'}
        </button>
        <button type="button" className="btn btn-outline" onClick={onClose}>Keep open</button>
      </div>
    </div>
  )
}
