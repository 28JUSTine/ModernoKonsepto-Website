export function paymentLabel(status) {
  if (status === 'paid') return 'Paid'
  if (status === 'partial') return 'Partially-Paid'
  return 'Not Paid'
}

export function statusFromBalance(balanceText, net) {
  const text = String(balanceText ?? '').trim()
  if (text === '') return 'paid'
  const balance = Number(text)
  if (!Number.isFinite(balance) || balance < 0) return ''
  if (balance === 0) return 'paid'
  if (Math.round(balance * 100) === Math.round(Number(net) * 100)) return 'unpaid'
  return 'partial'
}
