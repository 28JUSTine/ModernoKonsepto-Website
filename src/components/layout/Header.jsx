import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router'
import { ChevronDown, Menu, Search, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import { useSite } from '../../context/SiteContext'
import Logo from '../Logo'

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/portfolio', label: 'Portfolio' },
  { to: '/locate', label: 'Locate' },
  { to: '/about', label: 'About' },
]

const navClass = ({ isActive }) =>
  `text-sm font-medium tracking-wider uppercase decoration-brand-500 decoration-2 underline-offset-8 transition-colors hover:underline ${isActive ? 'text-ink underline' : ''}`

export default function Header() {
  const { categories } = useSite()
  const { user, loading, logout } = useAuth()
  const { count } = useCart()
  const showCart = !loading && user?.role !== 'admin'
  const location = useLocation()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const searchInput = useRef(null)

  useEffect(() => {
    setMobileOpen(false)
    setSearchOpen(false)
  }, [location.pathname, location.search])

  useEffect(() => {
    if (searchOpen) searchInput.current?.focus()
  }, [searchOpen])

  useEffect(() => {
    if (!mobileOpen && !searchOpen) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileOpen(false)
        setSearchOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [mobileOpen, searchOpen])

  function handleSearch(e) {
    e.preventDefault()
    const q = query.trim()
    if (!q) return
    navigate(`/products?q=${encodeURIComponent(q)}`)
    setQuery('')
  }

  const [home, ...rest] = NAV_LINKS

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white/95 backdrop-blur">
      <div className="container-page flex h-16 items-center gap-8 sm:h-20">
        <Logo />

        <nav className="hidden items-center gap-8 lg:flex" aria-label="Main">
          <NavLink to={home.to} end className={navClass}>{home.label}</NavLink>

          <div className="group relative">
            <NavLink to="/products" className={(s) => `${navClass(s)} flex items-center gap-1`}>
              Products <ChevronDown className="size-4 transition group-hover:rotate-180" />
            </NavLink>
            <div className="invisible absolute top-full left-0 pt-4 opacity-0 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
              <ul className="max-h-[70vh] w-72 overflow-y-auto rounded-lg border border-neutral-200 bg-white p-2 shadow-xl">
                {categories.map((c) => (
                  <li key={c.slug}>
                    <Link
                      to={`/products?category=${c.slug}`}
                      className="flex items-center justify-between rounded-md px-3 py-2.5 text-sm hover:bg-brand-100"
                    >
                      {c.name}
                      <span className="text-xs text-neutral-400">{c.product_count}</span>
                    </Link>
                  </li>
                ))}
                <li className="mt-1 border-t border-neutral-100 pt-1">
                  <Link to="/products" className="block rounded-md px-3 py-2.5 text-sm font-medium underline decoration-brand-500 decoration-2 underline-offset-4 hover:bg-brand-100">
                    View all products →
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {rest.map((link) => (
            <NavLink key={link.to} to={link.to} className={navClass}>{link.label}</NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            className="grid size-10 place-items-center rounded-full hover:bg-neutral-100"
            aria-label={searchOpen ? 'Close search' : 'Search products'}
            aria-expanded={searchOpen}
          >
            {searchOpen ? <X className="size-5" /> : <Search className="size-5" />}
          </button>
          {user?.role === 'admin' && (
            <Link to="/admin" className="hidden text-sm font-medium lg:inline">Admin</Link>
          )}
          {showCart && (
            <Link to="/cart" className="hidden text-sm font-medium lg:inline">Cart{count > 0 ? ` (${count})` : ''}</Link>
          )}
          {user?.role === 'buyer' && (
            <Link to="/orders" className="hidden text-sm font-medium lg:inline">My orders</Link>
          )}
          {user ? (
            <button type="button" onClick={() => logout()} className="hidden text-sm font-medium lg:inline">Log out</button>
          ) : (
            <Link to="/login" className="hidden text-sm font-medium lg:inline">Log in</Link>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="grid size-10 place-items-center rounded-full hover:bg-neutral-100 lg:hidden"
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-neutral-200 bg-white">
          <form onSubmit={handleSearch} className="container-page flex gap-2 py-3 sm:gap-3 sm:py-4">
            <input
              ref={searchInput}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search panels, flooring, stone…"
              className="input"
              aria-label="Search products"
            />
            <button type="submit" className="btn btn-dark px-4 sm:px-6">Search</button>
          </form>
        </div>
      )}

      {mobileOpen && (
        <nav className="max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-t border-neutral-200 bg-white sm:max-h-[calc(100dvh-5rem)] lg:hidden" aria-label="Mobile">
          <div className="container-page flex flex-col gap-1 py-4">
            <NavLink to="/" end className={(s) => `${navClass(s)} py-2`}>Home</NavLink>
            <NavLink to="/products" end className={(s) => `${navClass(s)} py-2`}>All Products</NavLink>
            <div className="mb-2 grid grid-cols-2 gap-1 border-l-2 border-brand-500 pl-4">
              {categories.map((c) => (
                <Link key={c.slug} to={`/products?category=${c.slug}`} className="py-1.5 text-sm text-neutral-600 hover:text-ink">
                  {c.short_name}
                </Link>
              ))}
            </div>
            {rest.map((link) => (
              <NavLink key={link.to} to={link.to} className={(s) => `${navClass(s)} py-2`}>{link.label}</NavLink>
            ))}
            <NavLink to="/partnership" className={(s) => `${navClass(s)} py-2`}>Partner With Us</NavLink>
            {user?.role === 'admin' && <NavLink to="/admin" className={(s) => `${navClass(s)} py-2`}>Admin</NavLink>}
            {showCart && (
              <NavLink to="/cart" className={(s) => `${navClass(s)} py-2`}>Cart{count > 0 ? ` (${count})` : ''}</NavLink>
            )}
            {user?.role === 'buyer' && <NavLink to="/orders" className={(s) => `${navClass(s)} py-2`}>My orders</NavLink>}
            {user ? (
              <button type="button" onClick={() => logout()} className="py-2 text-left text-sm font-medium">Log out</button>
            ) : (
              <>
                <NavLink to="/login" className={(s) => `${navClass(s)} py-2`}>Log in</NavLink>
                <NavLink to="/signup" className={(s) => `${navClass(s)} py-2`}>Sign up</NavLink>
              </>
            )}
            <Link to="/quotation" className="btn btn-primary mt-3 sm:hidden">Request Quotation</Link>
          </div>
        </nav>
      )}
    </header>
  )
}
