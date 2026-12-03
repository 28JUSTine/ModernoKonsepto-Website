export function paymentLabel(status) {
  if (status === 'paid') return 'Paid'
  if (status === 'partial') return 'Partially-Paid'
  return 'Not Paid'
}

export function cashOnDelivery(name) {
  return String(name || '').trim().toLowerCase() === 'cash on delivery'
}

export function figuresFromPaid(paidText, net, paymentName) {
  const text = String(paidText ?? '').trim()
  const netCents = Math.round((Number(net) || 0) * 100)
  if (text === '') {
    if (cashOnDelivery(paymentName)) {
      return { paid: null, balance: netCents / 100, status: netCents === 0 ? 'paid' : 'unpaid' }
    }
    return { paid: null, balance: null, status: 'paid' }
  }
  const paid = Number(text)
  if (!Number.isFinite(paid) || paid < 0) return { error: 'Enter the paid amount as a number, or leave it blank.' }
  const paidCents = Math.round(paid * 100)
  if (paidCents > netCents) return { error: 'The paid amount cannot be more than the net total.' }
  if (paidCents === netCents) return { paid, balance: null, status: 'paid' }
  const balanceCents = netCents - paidCents
  const status = balanceCents === netCents ? 'unpaid' : 'partial'
  return { paid, balance: balanceCents / 100, status }
}
