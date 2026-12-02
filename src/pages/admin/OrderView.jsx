import { Link, useParams } from 'react-router'
import { ErrorMessage, Loading } from '../../components/Status'
import { useAuth } from '../../context/AuthContext'
import { useApi } from '../../hooks/useApi'
import BrandName from '../../components/BrandName'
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
  const order = useApi(`/api/admin/orders/${id}`)

  if (order.loading) return <Loading />
  if (order.error) return <ErrorMessage error={order.error} />

  const data = order.data
  const quotation = data.kind === 'quotation'
  const canEdit = quotation ? can(user, 'quotations.update') : can(user, 'orders.update')
  const back = quotation ? '/admin/orders/quotations' : '/admin/orders'
  const numberLabel = quotation ? 'Quote No.' : 'DR No.'

  return (
    <div className="grid max-w-3xl gap-6">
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
        <Row label="Assistance fee" value={formatPesos(data.assistance_fee)} />
        <Row label="Discount" value={formatPesos(data.discount_amount)} />
        <Row label="Discount applies to" value={SCOPE_LABELS[data.discount_scope] || 'Whole order'} />
        <Row label="Balance" value={data.balance == null ? '-' : formatPesos(data.balance)} />
        <Row label="Payment status" value={paymentLabel(data.payment_status)} />
      </dl>

      {data.admin_notes && (
        <div className="text-sm">
          <p className="text-neutral-600">Notes</p>
          <p className="mt-1 whitespace-pre-wrap">{data.admin_notes}</p>
        </div>
      )}

      <div>
        <p className="text-sm font-medium">Materials</p>
        <ul className="mt-2 text-sm">
          {data.items.map((item) => (
            <li key={item.material_id}>{item.quantity} × {item.name}</li>
          ))}
        </ul>
      </div>

      <div className="rounded-2xl bg-sand p-4 text-sm">
        <p>Goods: {formatPesos(data.goods_total)}</p>
        <p className="mt-1">Delivery fee: {formatPesos(data.delivery_fee)}</p>
        <p className="mt-1">Assistance fee: {formatPesos(data.assistance_fee)}</p>
        <p className="mt-1">Discount: {formatPesos(data.discount_amount)}</p>
        <p className="mt-2 text-base font-medium">Net total: {formatPesos(data.total)}</p>
      </div>

      {!quotation && canEdit && (
        <p className="text-sm">
          <a className="underline decoration-brand-500 decoration-2 underline-offset-4" href={`/api/admin/orders/${id}/sales-order.pdf`}>Sales order</a>
          <span className="mx-2 text-neutral-300">/</span>
          <a className="underline decoration-brand-500 decoration-2 underline-offset-4" href={`/api/admin/orders/${id}/delivery-receipt.pdf`}>Delivery receipt</a>
        </p>
      )}
    </div>
  )
}
