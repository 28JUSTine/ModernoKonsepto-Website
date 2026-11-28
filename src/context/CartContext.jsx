import { createContext, useContext, useEffect, useState } from 'react'

const STORAGE_KEY = 'mk-cart'
const CartContext = createContext(null)

function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    if (!Array.isArray(saved)) return []
    return saved.filter((item) => item && item.slug && Number.isInteger(item.quantity) && item.quantity >= 1)
  } catch {
    return []
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readCart)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  function addItem({ slug, name, unitPrice, quantity }) {
    setItems((current) => {
      const existing = current.find((item) => item.slug === slug)
      if (!existing) return [...current, { slug, name, unitPrice, quantity }]
      return current.map((item) => (
        item.slug === slug
          ? { ...item, name, unitPrice, quantity: item.quantity + quantity }
          : item
      ))
    })
  }

  function setQuantity(slug, quantity) {
    if (!Number.isInteger(quantity) || quantity < 1) return
    setItems((current) => current.map((item) => (item.slug === slug ? { ...item, quantity } : item)))
  }

  function removeItem(slug) {
    setItems((current) => current.filter((item) => item.slug !== slug))
  }

  function clear() {
    setItems([])
  }

  const count = items.reduce((total, item) => total + item.quantity, 0)

  return (
    <CartContext.Provider value={{ items, count, addItem, setQuantity, removeItem, clear }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const value = useContext(CartContext)
  if (!value) throw new Error('useCart must be used inside CartProvider')
  return value
}
