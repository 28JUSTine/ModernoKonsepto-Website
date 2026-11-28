import { Link } from 'react-router'
import CartLines from '../components/CartLines'
import PageHeader from '../components/PageHeader'
import { useCart } from '../context/CartContext'
import { useApi } from '../hooks/useApi'
import { cartTotal, pricedItems } from '../lib/cart'
import { formatPesos } from '../lib/money'

export default function Cart() {
  const { items, setQuantity, removeItem } = useCart()
  const products = useApi('/api/products')
  const lines = pricedItems(items, products.data)
  const total = cartTotal(lines)

  function changeQuantity(slug, value) {
    const quantity = Number.parseInt(value, 10)
    if (!Number.isInteger(quantity) || quantity < 1) return
    setQuantity(slug, quantity)
  }

  return (
    <>
      <PageHeader title="Cart" description="Materials you added, with the current estimated price." crumbs={[{ label: 'Cart' }]} />
      <section className="container-page max-w-3xl py-10">
        <CartLines items={lines} onQuantity={changeQuantity} onRemove={removeItem} />
        {lines.length > 0 && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <p className="text-lg font-medium">Total: {formatPesos(total)}</p>
            <Link to="/checkout" className="btn btn-primary">Place Order</Link>
          </div>
        )}
      </section>
    </>
  )
}
