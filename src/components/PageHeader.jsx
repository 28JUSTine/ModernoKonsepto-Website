import { Link } from 'react-router'

export default function PageHeader({ title, description, crumbs = [] }) {
  return (
    <section className="bg-sand">
      <div className="container-page py-10 sm:py-16 lg:py-20">
        <nav aria-label="Breadcrumb" className="text-xs tracking-wider text-neutral-500 uppercase">
          <Link to="/" className="hover:text-ink hover:underline hover:decoration-brand-500">Home</Link>
          {crumbs.map((crumb) => (
            <span key={crumb.label}>
              <span className="mx-2">/</span>
              {crumb.to ? (
                <Link to={crumb.to} className="hover:text-ink hover:underline hover:decoration-brand-500">{crumb.label}</Link>
              ) : (
                <span className="text-ink">{crumb.label}</span>
              )}
            </span>
          ))}
        </nav>
        <h1 className="mt-3 text-3xl font-medium sm:mt-4 sm:text-4xl lg:text-5xl">{title}</h1>
        {description && <p className="mt-3 max-w-2xl text-sm text-neutral-600 sm:mt-4 sm:text-base">{description}</p>}
      </div>
    </section>
  )
}
