import { useMemo, useState } from 'react'
import OrderToolbar from '../../components/admin/OrderToolbar'
import MaterialPicker from '../../components/MaterialPicker'
import { PRINT_NOTE_LIMIT, withNotes } from '../../components/PrintNotes'
import Field from '../../components/forms/Field'
import { ErrorMessage, Loading } from '../../components/Status'
import { useApi } from '../../hooks/useApi'
import { formatPesos } from '../../lib/money'

const EMPTY_FILTERS = {
  date_from: '',
  date_to: '',
  year: '',
  month: '',
  page_name: '',
  warehouse: '',
  material_id: '',
  internal_code: '',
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

function queryString(filters, extras) {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(filters)) {
    if (value) params.set(key, value)
  }
  for (const extra of extras) {
    const name = extra.name.trim()
    if (!name) continue
    params.append('extra_item', name)
    params.append('extra_qty', extra.quantity || '1')
  }
  const text = params.toString()
  return text ? `?${text}` : ''
}

export default function PurchaseOrders() {
  const filters = useApi('/api/admin/purchase-filters')
  const [draft, setDraft] = useState(EMPTY_FILTERS)
  const [applied, setApplied] = useState(EMPTY_FILTERS)
  const [extras, setExtras] = useState([{ name: '', quantity: '1' }])
  const [appliedExtras, setAppliedExtras] = useState([])
  const [requested, setRequested] = useState(false)
  const [formError, setFormError] = useState('')
  const [printNotes, setPrintNotes] = useState('')
  const list = useApi(requested ? `/api/admin/purchase-list${queryString(applied, appliedExtras)}` : null)

  const materials = filters.data?.materials ?? []
  const visibleMaterials = useMemo(() => {
    if (!draft.warehouse) return materials
    return materials.filter((item) => item.warehouse === draft.warehouse)
  }, [materials, draft.warehouse])
  const codes = useMemo(() => {
    const rows = draft.material_id
      ? visibleMaterials.filter((item) => String(item.id) === draft.material_id)
      : visibleMaterials
    return [...new Set(rows.map((item) => item.internal_code).filter(Boolean))].sort()
  }, [visibleMaterials, draft.material_id])

  function update(field, value) {
    setDraft((current) => ({ ...current, [field]: value }))
  }

  function showList(event) {
    event.preventDefault()
    setFormError('')
    if (draft.date_from && draft.date_to && draft.date_from > draft.date_to) {
      setFormError('The start date must be on or before the end date.')
      return
    }
    for (const extra of extras) {
      if (!extra.name.trim()) continue
      if (!extra.quantity || Number(extra.quantity) < 1) {
        setFormError('Enter a quantity of 1 or more for each additional item.')
        return
      }
    }
    setRequested(true)
    setApplied({ ...draft })
    setAppliedExtras(extras.map((extra) => ({ ...extra })))
  }

  if (filters.loading && !filters.data) return <Loading />
  if (filters.error) return <ErrorMessage error={filters.error} />

  const pages = filters.data?.pages ?? []
  const warehouses = filters.data?.warehouses ?? []
  const downloadQuery = queryString(applied, appliedExtras)

  return (
    <div>
      <OrderToolbar />
      <h2 className="mt-6 text-xl font-medium">Generate Purchase Order</h2>

      <form onSubmit={showList} className="mt-4 grid gap-4 rounded-2xl border border-neutral-200 p-4">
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
          <Field label="Page" name="page_name">
            <select id="page_name" className="input" value={draft.page_name} onChange={(event) => update('page_name', event.target.value)}>
              <option value="">All</option>
              <option value="none">Not assigned</option>
              {pages.map((page) => <option key={page.id} value={page.id}>{page.name}</option>)}
            </select>
          </Field>
          <Field label="Warehouse" name="warehouse">
            <select
              id="warehouse"
              className="input"
              value={draft.warehouse}
              onChange={(event) => {
                const warehouse = event.target.value
                setDraft((current) => ({
                  ...current,
                  warehouse,
                  material_id: '',
                  internal_code: '',
                }))
              }}
            >
              <option value="">All warehouses</option>
              {warehouses.map((name) => <option key={name} value={name}>{name}</option>)}
            </select>
          </Field>
          <Field label="Material" name="material_id">
            <MaterialPicker
              materials={visibleMaterials}
              value={draft.material_id}
              lineNumber="for the purchase order"
              onChange={(value) => {
                const chosen = visibleMaterials.find((item) => String(item.id) === value)
                setDraft((current) => ({
                  ...current,
                  material_id: value,
                  internal_code: chosen?.internal_code || '',
                }))
              }}
            />
          </Field>
          <Field label="Internal code" name="internal_code">
            <select id="internal_code" className="input" value={draft.internal_code} onChange={(event) => update('internal_code', event.target.value)}>
              <option value="">All codes</option>
              {codes.map((code) => <option key={code} value={code}>{code}</option>)}
            </select>
          </Field>
        </div>

        <div className="grid gap-3">
          <p className="text-sm font-medium">Additional items</p>
          {extras.map((extra, index) => (
            <div key={index} className="grid gap-3 sm:grid-cols-[1fr_8rem]">
              <input
                className="input"
                aria-label={`Additional item ${index + 1}`}
                placeholder="Item to buy"
                value={extra.name}
                onChange={(event) => {
                  const name = event.target.value
                  setExtras((current) => current.map((row, rowIndex) => (rowIndex === index ? { ...row, name } : row)))
                }}
              />
              <input
                className="input"
                aria-label={`Quantity for additional item ${index + 1}`}
                type="number"
                min="1"
                value={extra.quantity}
                onChange={(event) => {
                  const quantity = event.target.value
                  setExtras((current) => current.map((row, rowIndex) => (rowIndex === index ? { ...row, quantity } : row)))
                }}
              />
            </div>
          ))}
          <button
            type="button"
            className="btn btn-outline w-fit"
            onClick={() => setExtras((current) => [...current, { name: '', quantity: '1' }])}
          >
            Add another item
          </button>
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
          <button type="submit" className="btn btn-dark">Show purchase order</button>
          <a className="btn btn-outline" href={withNotes(`/api/admin/purchase-order.pdf${downloadQuery}`, printNotes)}>Download PDF</a>
        </div>
      </form>

      {!requested && <p className="mt-6 text-neutral-600">Choose the warehouse and materials, then show the purchase order.</p>}
      {list.loading && <Loading />}
      {list.error && <ErrorMessage error={list.error} />}
      {list.data && (
        <section className="mt-6 grid gap-6">
          <p className="text-sm text-neutral-600">{list.data.summary}</p>
          {list.data.warehouses.length === 0 && list.data.extras.length === 0 && (
            <p className="text-neutral-600">No materials match these filters.</p>
          )}
          {list.data.warehouses.map((group) => (
            <div key={group.warehouse}>
              <h3 className="text-lg font-medium">Warehouse {group.warehouse}</h3>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead className="border-b border-neutral-200 text-xs tracking-wider uppercase">
                    <tr>
                      <th className="py-3 pr-4 font-medium">Material</th>
                      <th className="py-3 pr-4 font-medium">Internal code</th>
                      <th className="py-3 pr-4 font-medium">Qty</th>
                      <th className="py-3 pr-4 font-medium">DR No.</th>
                      <th className="py-3 pr-4 font-medium">Cost</th>
                      <th className="py-3 font-medium">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {group.lines.map((line) => (
                      <tr key={`${group.warehouse}-${line.internal_code}-${line.material}`} className="border-b border-neutral-100">
                        <td className="py-3 pr-4">{line.material}</td>
                        <td className="py-3 pr-4">{line.internal_code}</td>
                        <td className="py-3 pr-4">{line.quantity}</td>
                        <td className="py-3 pr-4">{line.orders.join(', ')}</td>
                        <td className="py-3 pr-4">{line.cost == null ? '—' : formatPesos(line.cost)}</td>
                        <td className="py-3">{line.line_total == null ? '—' : formatPesos(line.line_total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
          {list.data.extras.length > 0 && (
            <div>
              <h3 className="text-lg font-medium">Additional items</h3>
              <ul className="mt-3 text-sm">
                {list.data.extras.map((line) => (
                  <li key={`${line.name}-${line.quantity}`}>{line.quantity} × {line.name}</li>
                ))}
              </ul>
            </div>
          )}
          <p className="text-sm font-medium">Total: {formatPesos(list.data.grand_total || 0)}</p>
        </section>
      )}
    </div>
  )
}
