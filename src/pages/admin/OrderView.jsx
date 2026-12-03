import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { ErrorMessage, Loading } from '../../components/Status'
import { useAuth } from '../../context/AuthContext'
import { useApi } from '../../hooks/useApi'
import BrandName from '../../components/BrandName'
import { apiPost } from '../../lib/api'
import { formatPesos } from '../../lib/money'
import { paymentLabel } from '../../lib/payment'
import { can } from '../../lib/roles'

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

export default function OrderView() {
  const { id } = useParams()
  const { user } = useAuth()
  const [reload, setReload] = useState(0)
  const [updateAmount, setUpdateAmount] = useState('')
  const [updateError, setUpdateError] = useState('')
  const [saving, setSaving] = useState(false)
  const order = useApi(`/api/admin/orders/${id}?reload=${reload}`)

  if (order.loading) return <Loading />
  if (order.error) return <ErrorMessage error={order.error} />

  const data = order.data
  const quotation = data.kind === 'quotation'
  const canEdit = quotation ? can(user, 'quotations.update') : can(user, 'orders.update')
  const canUpdatePayment = can(user, 'orders.balance') || can(user, 'orders.update')
  const updates = data.payment_updates || []
  const partial = data.payment_status === 'partial'

  async function saveUpdate(event) {
    event.preventDefault()
    const typed = updateAmount.trim()
    const amount = Number(typed)
    if (!typed || Number.isNaN(amount) || amount <= 0) {
      setUpdateError('Enter the amount received.')
      return
    }
    if (amount > Number(data.balance)) {
      setUpdateError('The update cannot be more than the balance left.')
      return
    }
    setUpdateError('')
    setSaving(true)
    try {
      await apiPost(`/api/admin/orders/${id}/payment-update`, { amount })
      setUpdateAmount('')
      setReload((current) => current + 1)
    } catch (err) {
      setUpdateError(err.message || 'The payment update could not be saved.')
    } finally {
      setSaving(false)
    }
  }
  const back = quotation ? '/admin/orders/quotations' : '/admin/orders'
  const numberLabel = quotation ? 'Quote No.' : 'DR No.'

  return (
    <div className="grid max-w-5xl gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-medium">{numberLabel} {data.order_number}</h2>
        <div className="flex gap-4 text-sm">
          {canEdit && (
            <Link to={`/admin/orders/${id}/edit`} className="btn btn-primary">Edit</Link>
          )}
          <Link to={back} className="self-center underline decoration-brand-500 decoration-2 underline-offset-4">
            {quotation ? 'Back to quotations' : 'Back to orders'}
          </Link>
        </div>
      </div>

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
                <th className="px-4 py-3 text-right font-medium">Unit price</th>
                <th className="px-4 py-3 text-right font-medium">Amount</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((item) => (
                <tr key={item.material_id} className="border-b border-neutral-100">
                  <td className="px-4 py-3 font-medium">{item.name}</td>
                  <td className="px-4 py-3">{item.warehouse || '—'}</td>
                  <td className="px-4 py-3">{item.internal_code || '—'}</td>
                  <td className="px-4 py-3">{item.quantity}</td>
                  <td className="px-4 py-3 text-right">{formatPesos(item.unit_price)}</td>
                  <td className="px-4 py-3 text-right">{formatPesos(item.line_total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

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

      {!quotation && partial && canUpdatePayment && (
        <form onSubmit={saveUpdate} className="ml-auto grid w-full max-w-sm gap-3 text-sm">
          <label htmlFor="payment-update" className="font-medium">Update paid amount</label>
          <input
            id="payment-update"
            className="input"
            type="text"
            inputMode="decimal"
            value={updateAmount}
            onChange={(event) => setUpdateAmount(event.target.value)}
            placeholder="Amount received now"
          />
          <p className="text-neutral-600">This is added to the balance left. The original paid amount stays as it is.</p>
          {updateError && <p className="text-red-600">{updateError}</p>}
          <button type="submit" className="btn btn-primary w-fit" disabled={saving}>
            {saving ? 'Saving…' : 'Update payment'}
          </button>
        </form>
      )}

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

      {quotation && can(user, 'quotations.view') && (
        <p className="text-sm">
          <a className="underline decoration-brand-500 decoration-2 underline-offset-4" href={`/api/admin/quotations/${id}/quotation.pdf`}>Print quotation</a>
        </p>
      )}

      {!quotation && canEdit && (
        <p className="text-sm">
          <a className="underline decoration-brand-500 decoration-2 underline-offset-4" href={`/api/admin/orders/${id}/sales-order.pdf`}>Sales order</a>
          <span className="mx-2 text-neutral-300">/</span>
          <a className="underline decoration-brand-500 decoration-2 underline-offset-4" href={`/api/admin/orders/${id}/delivery-receipt.pdf`}>Delivery receipt</a>
          {updates.length > 0 && (
            <>
              <span className="mx-2 text-neutral-300">/</span>
              <a className="underline decoration-brand-500 decoration-2 underline-offset-4" href={`/api/admin/orders/${id}/updated-receipt.pdf`}>Print Updated Receipt</a>
            </>
          )}
        </p>
      )}
    </div>
  )
}
