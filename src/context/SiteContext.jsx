import { createContext, useContext } from 'react'
import { useApi } from '../hooks/useApi'

const SiteContext = createContext({ site: null, categories: [], loading: true, error: null })

export function SiteProvider({ children }) {
  const site = useApi('/api/site')
  const categories = useApi('/api/categories')

  const value = {
    site: site.data,
    categories: categories.data ?? [],
    loading: site.loading || categories.loading,
    error: site.error || categories.error,
  }

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>
}

export function useSite() {
  return useContext(SiteContext)
}
