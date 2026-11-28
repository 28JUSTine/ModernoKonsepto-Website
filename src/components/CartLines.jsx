import { lineTotal } from '../lib/cart'
import { formatPesos } from '../lib/money'

export default function CartLines({ items, onQuantity, onRemove }) {
  if (items.length === 0) {
    return <p className="text-neutral-600">Your cart is empty. Open a product and add it to the cart.</p>
  }

  return (
    <ul className="divide-y divide-neutral-200 border-y border-neutral-200">
      {items.map((item) => (
        <li key={item.slug} className="grid gap-3 py-4 sm:grid-cols-[1fr_8rem_auto] sm:items-center">
          <div>
            <p className="font-medium">{item.name}</p>
            <p className="mt-1 text-sm text-neutral-600">Estimated price: {formatPesos(item.unitPrice)}</p>
          </div>
          <label className="text-sm text-neutral-600">
            Quantity
            <input
              className="input mt-1"
              type="number"
              min="1"
              step="1"
              inputMode="numeric"
              aria-label={`Quantity for ${item.name}`}
              value={item.quantity}
              onChange={(event) => onQuantity(item.slug, event.target.value)}
            />
          </label>
          <div className="flex items-center justify-between gap-4 sm:justify-end">
            <p className="font-medium">{formatPesos(lineTotal(item.quantity, item.unitPrice))}</p>
            <button type="button" className="text-sm underline" onClick={() => onRemove(item.slug)}>
              Remove
            </button>
          </div>
        </li>
      ))}
    </ul>
  )
}
