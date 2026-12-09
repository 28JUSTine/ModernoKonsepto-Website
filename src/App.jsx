import { Navigate, Route, Routes } from 'react-router'
import Layout from './components/layout/Layout'
import Home from './pages/Home'
import Products from './pages/Products'
import ProductDetail from './pages/ProductDetail'
import Portfolio from './pages/Portfolio'
import Locate from './pages/Locate'
import About from './pages/About'
import Partnership from './pages/Partnership'
import Quotation from './pages/Quotation'
import Login from './pages/Login'
import ForgotPassword from './pages/ForgotPassword'
import Signup from './pages/Signup'
import MyOrders from './pages/MyOrders'
import NotFound from './pages/NotFound'
import RequireAdmin from './pages/admin/RequireAdmin'
import AdminLayout from './pages/admin/AdminLayout'
import AdminHome from './pages/admin/AdminHome'
import Materials from './pages/admin/Materials'
import MaterialForm from './pages/admin/MaterialForm'
import DeliveryFees from './pages/admin/DeliveryFees'
import PaymentModes from './pages/admin/PaymentModes'
import Orders from './pages/admin/Orders'
import OrderForm from './pages/admin/OrderForm'
import OrderView from './pages/admin/OrderView'
import PurchaseOrders from './pages/admin/PurchaseOrders'
import Reports from './pages/admin/Reports'
import Accounts from './pages/admin/Accounts'
import AccountForm from './pages/admin/AccountForm'
import Categories from './pages/admin/Categories'
import SalesSetup from './pages/admin/SalesSetup'
import Roles from './pages/admin/Roles'
import Partnerships from './pages/admin/Partnerships'
import PortfolioAdmin from './pages/admin/PortfolioAdmin'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="products" element={<Products />} />
        <Route path="products/:slug" element={<ProductDetail />} />
        <Route path="portfolio" element={<Portfolio />} />
        <Route path="locate" element={<Locate />} />
        <Route path="about" element={<About />} />
        <Route path="partnership" element={<Partnership />} />
        <Route path="quotation" element={<Quotation />} />
        <Route path="login" element={<Login />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
        <Route path="signup" element={<Signup />} />
        <Route path="cart" element={<Navigate to="/quotation" replace />} />
        <Route path="checkout" element={<Navigate to="/quotation" replace />} />
        <Route path="orders" element={<MyOrders />} />
        <Route element={<RequireAdmin />}>
          <Route path="admin" element={<AdminLayout />}>
            <Route index element={<AdminHome />} />
            <Route path="accounts" element={<Accounts />} />
            <Route path="accounts/new" element={<AccountForm />} />
            <Route path="accounts/:id" element={<AccountForm />} />
            <Route path="materials" element={<Materials />} />
            <Route path="materials/new" element={<MaterialForm />} />
            <Route path="materials/:id" element={<MaterialForm />} />
            <Route path="delivery-fees" element={<DeliveryFees />} />
            <Route path="categories" element={<Categories />} />
            <Route path="payment-modes" element={<PaymentModes />} />
            <Route path="sales-setup" element={<SalesSetup />} />
            <Route path="orders" element={<Orders />} />
            <Route path="orders/quotations" element={<Orders kind="quotation" />} />
            <Route path="orders/new" element={<OrderForm kind="order" />} />
            <Route path="orders/quotations/new" element={<OrderForm kind="quotation" />} />
            <Route path="orders/purchase" element={<PurchaseOrders />} />
            <Route path="orders/:id" element={<OrderView />} />
            <Route path="orders/:id/edit" element={<OrderForm />} />
            <Route path="reports" element={<Reports />} />
            <Route path="partnerships" element={<Partnerships />} />
            <Route path="portfolio" element={<PortfolioAdmin />} />
            <Route path="roles" element={<Roles />} />
          </Route>
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
