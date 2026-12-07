import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import TopBar from './TopBar'
import Header from './Header'
import Footer from './Footer'

export default function Layout() {
  const { pathname } = useLocation()
  const staffPage = pathname === '/admin' || pathname.startsWith('/admin/')

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="flex min-h-screen flex-col">
      {!staffPage && <TopBar />}
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      {!staffPage && <Footer />}
    </div>
  )
}
