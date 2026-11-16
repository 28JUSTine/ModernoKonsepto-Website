import { Link } from 'react-router'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export default function NotFound() {
  useDocumentTitle('Page Not Found')

  return (
    <section className="container-page py-20 text-center sm:py-32">
      <p className="text-7xl font-bold text-ink"><span className="bg-brand-500 px-3">404</span></p>
      <h1 className="mt-4 text-3xl font-medium">We couldn't find that page</h1>
      <p className="mt-3 text-neutral-600">The page may have moved, or the link might be incorrect.</p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Link to="/" className="btn btn-primary">Back to Home</Link>
        <Link to="/products" className="btn btn-outline">Browse Products</Link>
      </div>
    </section>
  )
}
