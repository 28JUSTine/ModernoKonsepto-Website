export function lineTotal(quantity, unitPrice) {
  return Math.round(quantity * Number(unitPrice) * 100) / 100
}

export function pricedItems(items, products) {
  const bySlug = new Map((products ?? []).map((product) => [product.slug, product]))
  return items.map((item) => {
    const product = bySlug.get(item.slug)
    const unitPrice = product && product.selling_price != null ? Number(product.selling_price) : Number(item.unitPrice)
    return {
      ...item,
      name: product?.name || item.name,
      unitPrice,
    }
  })
}

export function cartTotal(items) {
  return items.reduce((total, item) => total + lineTotal(item.quantity, item.unitPrice), 0)
}
