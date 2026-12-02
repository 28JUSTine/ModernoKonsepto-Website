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
  if (!user || user.role === 'buyer') return false
  if (isSuper(user)) return true
  if (user.role === 'sales_order' || user.role === 'purchase_order' || user.role === 'accounting') return true
  return Array.isArray(user.permissions) && user.permissions.length > 0
}

export function can(user, permission) {
  if (isSuper(user)) return true
  return Boolean(user?.permissions?.includes(permission))
}
