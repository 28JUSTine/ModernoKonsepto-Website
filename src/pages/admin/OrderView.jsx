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
import { OrderHistory, OrderStatus, ReturnForm, ReturnRefundForm, UpdateForm } from './OrderProgress'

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

function ReturnBill({ bill, updates }) {
  const giveBack = Number(bill.amount_to_return) > 0
  return (
    <div className="ml-auto grid w-fit gap-1 text-right text-sm">
      <p className="font-medium">Net total: {formatPesos(bill.total)}</p>
      <p>Payment updates: {formatPesos(bill.payment_updates_total)}</p>
      <p>Total Paid amount: {formatPesos(bill.total_paid)}</p>
      <p>Amount to return: {formatPesos(bill.amount_to_return)}</p>
      {(bill.refunds || []).map((refund) => (
        <p key={refund.id}>Amount returned: {formatPesos(refund.amount)}</p>
      ))}
      {giveBack && <p>Balance left to return: {formatPesos(bill.return_balance)}</p>}
      {giveBack && <p className="font-medium">Total amount returned: {formatPesos(bill.amount_returned)}</p>}
      <p>Balance To Pay: {formatPesos(bill.balance_to_pay || 0)}</p>
      {giveBack && <p>Return status: {paymentLabel(bill.return_status)}</p>}
      {!giveBack && <p>Payment status: {paymentLabel(bill.payment_status)}</p>}
      {updates.map((update) => (
        <p key={update.id}>Payment update: {formatPesos(update.amount)}</p>
      ))}
    </div>
  )
}

function OrderBill({ bill, updates, quotation, showStatus = true }) {
  return (
    <div className="ml-auto flex w-fit flex-wrap justify-end gap-x-12 gap-y-2 text-sm">
      <div className="grid gap-1">
        <p>Assistance fee: {formatPesos(bill.assistance_fee)}</p>
        <p>Items: {formatPesos(bill.goods_total)}</p>
        <p>Delivery fee: {formatPesos(bill.delivery_fee)}</p>
      </div>
      <div className="grid gap-1">
        <p>Discount: {formatPesos(bill.discount_amount)}</p>
        <p className="font-medium">Net total: {formatPesos(bill.total)}</p>
        <p>Paid amount: {bill.paid_amount == null ? '—' : formatPesos(bill.paid_amount)}</p>
        <p>
          {Number(bill.balance) > 0 ? 'Balance To Pay' : 'Balance'}: {bill.balance == null ? formatPesos(0) : formatPesos(bill.balance)}
        </p>
        {showStatus && !quotation && <p>Payment status: {paymentLabel(bill.payment_status)}</p>}
        {updates.map((update) => (
          <p key={update.id}>Payment update: {formatPesos(update.amount)}</p>
        ))}
      </div>
    </div>
  )
}

function PrintLink({ href, children }) {
  return (
    <a className="underline decoration-brand-500 decoration-2 underline-offset-4" href={href}>{children}</a>
  )
}

function cents(value) {
  return Math.round(Number(value || 0) * 100) / 100
}

function priceGap(name, earlier, later) {
  const difference = cents(later) - cents(earlier)
  if (!difference) return ''
  const direction = difference > 0 ? 'higher' : 'lower'
  return `${formatPesos(Math.abs(difference))} ${direction} than ${name}`
}

function lineQuote(originalItems, latestItems, line) {
  const earlier = originalItems.find((item) => item.material_id === line.material_id)
  if (earlier) return priceGap(earlier.name, earlier.unit_price, line.unit_price)
  const reduced = originalItems.filter((item) => {
    const current = latestItems.find((row) => row.material_id === item.material_id)
    return !current || current.quantity < item.quantity
  })
  return reduced.map((item) => priceGap(item.name, item.unit_price, line.unit_price)).filter(Boolean).join('. ')
}

function changedLines(original, latest) {
  if (!latest.length) return []
  const rows = latest.filter((line) => {
    const earlier = original.find((item) => item.material_id === line.material_id)
    return !earlier || earlier.quantity !== line.quantity || cents(earlier.unit_price) !== cents(line.unit_price)
  })
  for (const item of original) {
    if (!latest.some((line) => line.material_id === item.material_id)) {
      rows.push({ ...item, quantity: 0, unit_price: item.unit_price, warehouse: item.warehouse, internal_code: item.internal_code })
    }
  }
  return rows
}

function MaterialSection({ title, original, latest, comparedWith, keepRemovedAmount = false }) {
  const source = comparedWith || latest
  return (
    <section className="overflow-hidden rounded-2xl border-2 border-ink">
      <div className="bg-brand-500 px-4 py-3">
        <h3 className="text-lg font-medium">{title}</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-neutral-200 text-xs tracking-wider uppercase">
            <tr>
              <th className="px-4 py-3 font-medium">Material</th>
              <th className="px-4 py-3 font-medium">Warehouse</th>
              <th className="px-4 py-3 font-medium">Internal code</th>
              <th className="px-4 py-3 font-medium">Qty</th>
              <th className="px-4 py-3 font-medium">Updated qty</th>
              <th className="px-4 py-3 text-right font-medium">Unit price</th>
              <th className="px-4 py-3 text-right font-medium">Amount</th>
            </tr>
          </thead>
          <tbody>
            {latest.map((line) => {
              const earlier = original.find((item) => item.material_id === line.material_id)
              const pricedQty = keepRemovedAmount && Number(line.quantity) === 0 && earlier ? earlier.quantity : line.quantity
              const amount = cents(pricedQty) * cents(line.unit_price)
              const quote = lineQuote(original, source, line)
              return (
                <tr key={line.material_id} className="border-b border-neutral-100">
                  <td className="px-4 py-3 font-medium">
                    <span className="block">{line.name}</span>
                    {quote && <span className="mt-1 block text-xs font-normal text-neutral-600">{quote}</span>}
                  </td>
                  <td className="px-4 py-3">{line.warehouse || '—'}</td>
                  <td className="px-4 py-3">{line.internal_code || '—'}</td>
                  <td className="px-4 py-3">{earlier ? earlier.quantity : '—'}</td>
                  <td className="px-4 py-3">{line.quantity}</td>
                  <td className="px-4 py-3 text-right">{formatPesos(line.unit_price)}</td>
                  <td className="px-4 py-3 text-right">{formatPesos(amount)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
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
  const updateItems = data.update_revision?.items || []
  const updatedSection = !quotation && updateItems.length > 0 && changedLines(data.items, updateItems).length > 0
  const returnSection = !quotation && Boolean(data.return_revision)
  const cut = data.return_revision?.saved_at
  const earlierPayments = updates.filter((row) => !row.paid_on || !cut || Date.parse(row.paid_on) < Date.parse(cut))
  const laterPayments = updates.filter((row) => row.paid_on && cut && Date.parse(row.paid_on) >= Date.parse(cut))
  const originalUpdates = updatedSection || returnSection ? [] : updates
  const updatedUpdates = returnSection && updatedSection ? earlierPayments : updates
  const returnUpdates = returnSection && updatedSection ? laterPayments : updates
  const returnBaseline = updateItems.length ? updateItems : data.items
  const returnItems = changedLines(returnBaseline, data.return_revision?.items || [])
  const back = quotation ? '/admin/orders/quotations' : '/admin/orders'
  const numberLabel = quotation ? 'Quote No.' : 'DR No.'

  function refresh() {
    setDialog('')
    setReload((current) => current + 1)
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="flex justify-end lg:col-span-2">
        <Link to={back} className="btn btn-outline">
          {quotation ? 'Back to quotations' : 'Back to orders'}
        </Link>
      </div>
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
                </>
              )}
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {canChange && !data.update_revision && (
            <button type="button" className="btn btn-primary" onClick={() => setDialog('edit')}>Edit</button>
          )}
          {!quotation && canChange && data.fulfillment_status !== 'complete' && (
            <button type="button" className="btn btn-outline" onClick={() => setDialog('update')}>Update</button>
          )}
          {!quotation && canChange && (
            <>
              <button type="button" className="btn btn-outline" onClick={() => setDialog('return')}>Return</button>
              <button type="button" className="btn btn-outline" onClick={() => setDialog('cancel')}>Cancel</button>
            </>
          )}
          {!quotation && (
            <OrderStatus order={data} orderId={id} onSaved={() => setReload((current) => current + 1)} canEdit={can(user, 'orders.update') && !closed} />
          )}
        </div>
      </div>

      {!quotation && (
        <aside className="lg:sticky lg:top-4 lg:col-start-2 lg:row-span-2 lg:row-start-2">
          <OrderHistory order={data} canDownload={canPrint} />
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

        <OrderBill
          quotation={quotation}
          updates={originalUpdates}
          showStatus={!updatedSection && !returnSection}
          bill={{
            assistance_fee: data.assistance_fee,
            goods_total: data.goods_total,
            delivery_fee: data.delivery_fee,
            discount_amount: data.discount_amount,
            total: data.total,
            paid_amount: data.paid_amount,
            balance: data.balance,
            payment_status: data.payment_status,
          }}
        />

        {updatedSection && (
          <div className="grid gap-3">
            <MaterialSection title="Updated Materials" original={data.items} latest={updateItems} />
            {data.update_bill && <OrderBill bill={data.update_bill} updates={updatedUpdates} quotation={quotation} showStatus={!returnSection} />}
            {canPrint && (
              <p className="flex flex-wrap gap-x-2 gap-y-1 text-sm">
                <PrintLink href={`/api/admin/orders/${id}/updated-sales-order.pdf`}>Updated sales order</PrintLink>
                <span className="text-neutral-300">/</span>
                <PrintLink href={`/api/admin/orders/${id}/updated-receipt.pdf`}>Updated Delivery Receipt</PrintLink>
              </p>
            )}
          </div>
        )}
        {!quotation && returnItems.length > 0 && (
          <div className="grid gap-3">
            <MaterialSection
              title="Return / exchange"
              original={returnBaseline}
              latest={returnItems}
              comparedWith={data.return_revision?.items || []}
              keepRemovedAmount
            />
            {data.return_bill?.buyer_paid ? (
              <ReturnBill bill={data.return_bill} updates={returnUpdates} />
            ) : (
              data.return_bill && <OrderBill bill={data.return_bill} updates={returnUpdates} quotation={quotation} />
            )}
            {data.return_bill?.buyer_paid && data.return_bill.return_status !== 'paid' && can(user, 'orders.balance') && (
              <button type="button" className="btn btn-outline w-fit" onClick={() => setDialog('refund')}>Amount returned</button>
            )}
            {canPrint && (
              <p className="text-sm">
                <PrintLink href={`/api/admin/orders/${id}/return-exchange.pdf`}>Return and Exchange Receipt</PrintLink>
              </p>
            )}
          </div>
        )}

        <dl className="grid gap-4 text-sm sm:grid-cols-2">
          <Row label="Customer" value={data.customer_name} />
          <Row label="Buyer Account/Email" value={data.buyer_account} />
          <Row label="Contact number" value={data.contact_number} />
          <Row label="City" value={data.city} />
          <Row label="Address" value={data.address} />
          <Row label="Page" value={<BrandName name={data.page_name} logo={data.page_logo} empty="Not assigned" />} />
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
      {dialog === 'refund' && (
        <Popup title="Amount returned" onClose={() => setDialog('')}>
          <ReturnRefundForm orderId={id} balanceLeft={data.return_bill?.return_balance} onSaved={refresh} />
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
