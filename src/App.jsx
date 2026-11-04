import { Route, Routes } from 'react-router'
import Layout from './components/layout/Layout'
import Home from './pages/Home'
import Products from './pages/Products'
import ProductDetail from './pages/ProductDetail'
import Portfolio from './pages/Portfolio'
import Locate from './pages/Locate'
import About from './pages/About'
import Partnership from './pages/Partnership'
import Quotation from './pages/Quotation'
import NotFound from './pages/NotFound'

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
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
