import { useEffect, useState } from 'react'
import { apiGet } from '../lib/api'

export function useApi(path) {
  const [state, setState] = useState({ data: null, loading: true, error: null })

  useEffect(() => {
    if (!path) {
      setState({ data: null, loading: false, error: null })
      return
    }
    const controller = new AbortController()
    setState((prev) => ({ ...prev, loading: true, error: null }))

    apiGet(path, { signal: controller.signal })
      .then((data) => setState({ data, loading: false, error: null }))
      .catch((error) => {
        if (error.name !== 'AbortError') setState({ data: null, loading: false, error })
      })

    return () => controller.abort()
  }, [path])

  return state
}
