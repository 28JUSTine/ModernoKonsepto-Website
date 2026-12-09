import { useState } from 'react'
import { PRINT_NOTE_LIMIT, withNotes } from '../../components/PrintNotes'
import Field from '../../components/forms/Field'
import Pager from '../../components/Pager'
import { ErrorMessage, Loading } from '../../components/Status'
import { useApi } from '../../hooks/useApi'
import { formatPesos } from '../../lib/money'

const EMPTY_FILTERS = {
  date_from: '',
  date_to: '',
  year: '',
  month: '',
  seller: '',
  page_name: '',
  payment_mode: '',
}

const MONTHS = [
  ['1', 'January'],
  ['2', 'February'],
  ['3', 'March'],
  ['4', 'April'],
  ['5', 'May'],
  ['6', 'June'],
  ['7', 'July'],
  ['8', 'August'],
  ['9', 'September'],
  ['10', 'October'],
  ['11', 'November'],
  ['12', 'December'],
]

const SALES_COLUMNS = [
  ['date', 'Date'],
  ['order_number', 'DR No.'],
  ['buyer_name', 'Buyer'],
  ['seller_name', 'Sales executive'],
  ['page_name', 'Page'],
  ['payment_mode', 'Payment'],
  ['payment_status', 'Payment status'],
  ['order_status', 'Status'],
  ['materials', 'Materials'],
  ['goods_total', 'Items'],
  ['delivery_fee', 'Delivery fee'],
  ['total', 'Total'],
  ['paid_amount', 'Paid amount'],
  ['payment_updates', 'Payment updates'],
  ['amount_returned', 'Amount returned'],
  ['balance', 'Balance'],
]

const ACCOUNTING_COLUMNS = [
  ...SALES_COLUMNS,
  ['cost_total', 'Cost of goods'],
  ['margin', 'Margin'],
]

const MONEY_COLUMNS = new Set(['goods_total', 'delivery_fee', 'total', 'paid_amount', 'balance', 'cost_total', 'margin', 'amount_returned'])

function queryString(filters) {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(filters)) {
    if (value) params.set(key, value)
  }
  const text = params.toString()
  return text ? `?${text}` : ''
}

function showCell(row, key) {
  const value = row[key]
  if (value == null || value === '') return '-'
  if (MONEY_COLUMNS.has(key)) return formatPesos(value)
  return value
}

export default function Reports() {
  const filters = useApi('/api/admin/report-filters')
  const [kind, setKind] = useState('sales')
  const [draft, setDraft] = useState(EMPTY_FILTERS)
  const [applied, setApplied] = useState(EMPTY_FILTERS)
  const [requested, setRequested] = useState(false)
  const [page, setPage] = useState(1)
  const [formError, setFormError] = useState('')
  const [printNotes, setPrintNotes] = useState('')
  const report = useApi(requested ? `/api/admin/reports/${kind}${queryString({ ...applied, page })}` : null)

  function update(field, value) {
    setDraft((current) => ({ ...current, [field]: value }))
  }

  function showReport(event) {
    event.preventDefault()
    setFormError('')
    if (draft.date_from && draft.date_to && draft.date_from > draft.date_to) {
      setFormError('The start date must be on or before the end date.')
      return
    }
    if (draft.year && (Number(draft.year) < 2000 || Number(draft.year) > 2100)) {
      setFormError('Enter a year between 2000 and 2100.')
      return
    }
    setPage(1)
    setRequested(true)
    setApplied({ ...draft })
  }

  if (filters.loading && !filters.data) return <Loading />
  if (filters.error) return <ErrorMessage error={filters.error} />

  const pages = filters.data?.pages ?? []
  const payments = filters.data?.payments ?? []
  const sellers = filters.data?.sellers ?? []

  const columns = kind === 'accounting' ? ACCOUNTING_COLUMNS : SALES_COLUMNS
  const compact = kind === 'accounting'
  const cell = compact ? 'py-1.5 pr-2' : 'py-3 pr-3'
  const downloadQuery = queryString(applied)

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap gap-2">
        <button type="button" className={kind === 'sales' ? 'btn btn-primary' : 'btn btn-outline'} onClick={() => { setKind('sales'); setPage(1) }}>
          Sales
        </button>
        <button type="button" className={kind === 'accounting' ? 'btn btn-primary' : 'btn btn-outline'} onClick={() => { setKind('accounting'); setPage(1) }}>
          Accounting
        </button>
      </div>

      <form onSubmit={showReport} className="grid gap-4 rounded-2xl border border-neutral-200 p-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="From" name="date_from">
            <input id="date_from" className="input" type="date" value={draft.date_from} onChange={(event) => update('date_from', event.target.value)} />
          </Field>
          <Field label="To" name="date_to">
            <input id="date_to" className="input" type="date" value={draft.date_to} onChange={(event) => update('date_to', event.target.value)} />
          </Field>
          <Field label="Year" name="year">
            <input id="year" className="input" type="number" min="2000" max="2100" value={draft.year} onChange={(event) => update('year', event.target.value)} />
          </Field>
          <Field label="Month" name="month">
            <select id="month" className="input" value={draft.month} onChange={(event) => update('month', event.target.value)}>
              <option value="">All months</option>
              {MONTHS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </Field>
          <Field label="Sales executive" name="seller">
            <select id="seller" className="input" value={draft.seller} onChange={(event) => update('seller', event.target.value)}>
              <option value="">All</option>
              <option value="none">Not assigned</option>
              {sellers.map((seller) => <option key={seller.id} value={seller.id}>{seller.name}</option>)}
            </select>
          </Field>
          <Field label="Page" name="page_name">
            <select id="page_name" className="input" value={draft.page_name} onChange={(event) => update('page_name', event.target.value)}>
              <option value="">All</option>
              <option value="none">Not assigned</option>
              {pages.map((page) => <option key={page.id} value={page.id}>{page.name}</option>)}
            </select>
          </Field>
          <Field label="Payment mode" name="payment_mode">
            <select id="payment_mode" className="input" value={draft.payment_mode} onChange={(event) => update('payment_mode', event.target.value)}>
              <option value="">All</option>
              {payments.map((mode) => <option key={mode.id} value={mode.id}>{mode.name}</option>)}
            </select>
          </Field>
        </div>
        {formError && <p className="text-sm text-red-600">{formError}</p>}
        <Field label="Notes on this printout" name="print_notes">
          <textarea
            id="print_notes"
            className="input min-h-16"
            maxLength={PRINT_NOTE_LIMIT}
            value={printNotes}
            onChange={(event) => setPrintNotes(event.target.value)}
          />
        </Field>
        <div className="flex flex-wrap gap-3">
          <button type="submit" className="btn btn-dark">Show report</button>
          <a className="btn btn-outline" href={withNotes(`/api/admin/reports/${kind}/excel${downloadQuery}`, printNotes)}>Download Excel</a>
          <a className="btn btn-outline" href={withNotes(`/api/admin/reports/${kind}/pdf${downloadQuery}`, printNotes)}>Download PDF</a>
        </div>
      </form>

      {!requested && <p className="text-neutral-600">Choose filters, then show the report.</p>}
      {report.loading && <Loading />}
      {report.error && <ErrorMessage error={report.error} />}
      {report.data && (
        <section>
          <p className="text-sm text-neutral-600">{report.data.summary}</p>
          {report.data.cost_note && <p className="mt-2 text-sm text-neutral-600">{report.data.cost_note}</p>}
          {report.data.rows.length === 0 && <p className="mt-4 text-neutral-600">No orders match these filters.</p>}
          {report.data.rows.length > 0 && (
            <div className="mt-4 overflow-x-auto">
              <table className={`w-full min-w-[880px] text-left ${compact ? 'text-xs' : 'text-sm'}`}>
                <thead className={`border-b border-neutral-200 uppercase ${compact ? 'text-[11px] tracking-wide' : 'text-xs tracking-wider'}`}>
                  <tr>
                    {columns.map(([key, label]) => <th key={key} className={`${cell} align-bottom font-medium whitespace-normal`}>{label}</th>)}
                    <th className={`${cell} align-bottom font-medium whitespace-normal`}>Download Report</th>
                  </tr>
                </thead>
                <tbody>
                  {report.data.rows.map((row) => (
                    <tr key={row.order_number} className="border-b border-neutral-100">
                      {columns.map(([key]) => <td key={key} className={`max-w-[14rem] ${cell} align-top break-words whitespace-normal`}>{showCell(row, key)}</td>)}
                      <td className={`${cell} align-top whitespace-nowrap`}>
                        <a className="underline decoration-brand-500 decoration-2 underline-offset-4" href={`/api/admin/reports/${kind}/orders/${row.id}/report.pdf`}>Download Report</a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <Pager page={report.data.page || page} total={report.data.total || 0} onPage={setPage} />
          <p className={`mt-4 ${compact ? 'text-xs' : 'text-sm'}`}>
            {report.data.totals.order_count} {report.data.totals.order_count === 1 ? 'order' : 'orders'}. Items {formatPesos(report.data.totals.goods_total)}. Delivery {formatPesos(report.data.totals.delivery_fee)}. Total {formatPesos(report.data.totals.total)}. Paid {formatPesos(report.data.totals.paid_amount)}. Updates {formatPesos(report.data.totals.payment_updates)}. Returned {formatPesos(report.data.totals.amount_returned)}. Balance {formatPesos(report.data.totals.balance)}.
            {kind === 'accounting' && report.data.totals.cost_total != null && (
              <> Cost {formatPesos(report.data.totals.cost_total)}. Margin {formatPesos(report.data.totals.margin)}.</>
            )}
          </p>
        </section>
      )}
    </div>
  )
}
