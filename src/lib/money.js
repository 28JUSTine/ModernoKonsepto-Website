export function percentOf(amount, percent) {
  const base = Number(amount) || 0
  const rate = Number(percent) || 0
  return Math.round(base * rate) / 100
}

export function formatPesos(amount) {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 2,
  }).format(Number(amount) || 0)
}
