export const ROLE_LABELS = {
  super_admin: 'Super admin',
  sales_order: 'Sales order',
  purchase_order: 'Purchase order',
  accounting: 'Accounting',
  buyer: 'Buyer',
  admin: 'Super admin',
}

export function roleLabel(role) {
  return ROLE_LABELS[role] || 'Buyer'
}

export function isSuper(user) {
  return user?.role === 'super_admin' || user?.role === 'admin'
}

export function isStaff(user) {
  return isSuper(user) || user?.role === 'sales_order' || user?.role === 'purchase_order' || user?.role === 'accounting'
}

export function canOpen(user, area) {
  if (isSuper(user)) return true
  return user?.role === area
}
