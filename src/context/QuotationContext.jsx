import { createContext, useContext, useEffect, useState } from 'react'
import { useAuth } from './AuthContext'

const STORAGE_KEY = 'mk-quotation'
const PENDING_KEY = 'mk-quotation-pending'
const QuotationContext = createContext(null)

export function rememberQuotation(item, replace) {
  sessionStorage.setItem(PENDING_KEY, JSON.stringify({ item, replace: Boolean(replace) }))
}

function savedItems() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter((item) => item && item.slug && item.name)
      .map((item) => ({
        slug: String(item.slug),
        name: String(item.name),
        shade: String(item.shade || ''),
        quantity: Math.max(1, Number(item.quantity) || 1),
      }))
  } catch {
    return []
  }
}

export function quotationLine(item) {
  const shade = item.shade ? ` — ${item.shade}` : ''
  return `${item.quantity} x ${item.name}${shade}`
}

export function quotationMessage(items) {
  if (!items.length) return ''
  return `Quotation for ${items.map(quotationLine).join('; ')}`
}

function keptItem(item) {
  return {
    slug: String(item.slug),
    name: String(item.name),
    shade: String(item.shade || ''),
    quantity: Math.max(1, Number(item.quantity) || 1),
  }
}

export function QuotationProvider({ children }) {
  const { user, loading } = useAuth()
  const [items, setItems] = useState(savedItems)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  useEffect(() => {
    if (loading || !user) return
    const raw = sessionStorage.getItem(PENDING_KEY)
    if (!raw) return
    sessionStorage.removeItem(PENDING_KEY)
    let saved
    try {
      saved = JSON.parse(raw)
    } catch {
      return
    }
    if (!saved?.item?.slug || !saved?.item?.name) return
    const next = keptItem(saved.item)
    setItems((current) => {
      if (saved.replace) return [...current.filter((row) => row.slug !== next.slug), next]
      if (current.some((row) => row.slug === next.slug)) return current
      return [...current, next]
    })
  }, [user, loading])

  function addItem(item) {
    const next = keptItem(item)
    setItems((current) => {
      if (current.some((row) => row.slug === next.slug)) return current
      return [...current, next]
    })
  }

  function chooseItem(item) {
    const next = keptItem(item)
    setItems((current) => [...current.filter((row) => row.slug !== next.slug), next])
  }

  function setQuantity(slug, quantity) {
    const next = Math.max(1, Number(quantity) || 1)
    setItems((current) => current.map((row) => (row.slug === slug ? { ...row, quantity: next } : row)))
  }

  function removeItem(slug) {
    setItems((current) => current.filter((row) => row.slug !== slug))
  }

  function hasItem(slug) {
    return items.some((row) => row.slug === slug)
  }

  return (
    <QuotationContext.Provider value={{ items, addItem, chooseItem, setQuantity, removeItem, hasItem }}>
      {children}
    </QuotationContext.Provider>
  )
}

export function useQuotation() {
  const value = useContext(QuotationContext)
  if (!value) throw new Error('useQuotation must be used inside QuotationProvider')
  return value
}
