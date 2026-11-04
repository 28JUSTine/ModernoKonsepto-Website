import { useEffect } from 'react'

const SITE_NAME = 'Moderno Konsepto'

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | ${SITE_NAME}` : `${SITE_NAME} — Modern Surfaces for Thoughtful Spaces`
  }, [title])
}
