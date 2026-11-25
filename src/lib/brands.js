export const HOUSE_BRANDS = [
  { name: 'Inno Wood', src: '/brands/inno-wood.png' },
  { name: 'Ayos Bahay', src: '/brands/ayos-bahay.png' },
  { name: 'Luxe', src: '/brands/luxe.png' },
  { name: 'Xonsepto', src: '/brands/xonsepto.png' },
]

export function brandSrc(name) {
  const value = (name || '').toLowerCase()
  if (value.includes('inno')) return '/brands/inno-wood.png'
  if (value.includes('ayos')) return '/brands/ayos-bahay.png'
  if (value.includes('luxe')) return '/brands/luxe.png'
  if (value.includes('xonsepto')) return '/brands/xonsepto.png'
  if (value.includes('moderno')) return '/brands/moderno-konsepto.png'
  return null
}
