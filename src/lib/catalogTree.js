const GROUP_ORDER = [
  'Wall',
  'Ceiling',
  'Flooring',
  'Decking',
  'Divider',
  'WPC Fluted Panels',
  'Boards',
  'Stone Finishes',
  'Bamboo Series',
  'MDF',
  'PVC Ceiling Panel',
  'WPC Ceiling Baffle',
  'SPC Flooring',
  'Baseboard',
  'Bamboo Flooring',
  'Outdoor Decking',
  'Outdoor Bamboo Decking',
  'Column Bar',
  'PU Divider',
  'WPC Outdoor Cladding',
  'Wood Panels',
  'Gate & Fence',
]

function groupsFor(product) {
  const groups = []
  if (product.category_name) groups.push(product.category_name)
  if (product.subcategory) groups.push(product.subcategory)
  return groups.length ? groups : ['Other']
}

function groupIndex(name) {
  const index = GROUP_ORDER.indexOf(name)
  return index === -1 ? GROUP_ORDER.length : index
}

function sortBranches(nodes) {
  const branches = nodes.filter((node) => node.children)
  const products = nodes.filter((node) => node.slug)
  branches.sort((a, b) => groupIndex(a.name) - groupIndex(b.name))
  return [...branches.map((node) => ({ ...node, children: sortBranches(node.children) })), ...products]
}

function addProduct(nodes, groups, product) {
  if (groups.length === 0) {
    nodes.push({ name: product.name, slug: product.slug })
    return
  }

  const [name, ...rest] = groups
  let branch = nodes.find((node) => node.name === name && node.children)
  if (!branch) {
    branch = { name, children: [] }
    nodes.push(branch)
  }
  addProduct(branch.children, rest, product)
}

export function buildCatalog(products) {
  const indoor = []
  const outdoor = []

  for (const product of products) {
    const groups = groupsFor(product)
    if (product.application !== 'outdoor') addProduct(indoor, groups, product)
    if (product.application !== 'indoor') addProduct(outdoor, groups, product)
  }

  return {
    Indoor: sortBranches(indoor),
    Outdoor: sortBranches(outdoor),
  }
}

export function leafCount(node) {
  if (node.slug) return 1
  return node.children.reduce((total, child) => total + leafCount(child), 0)
}

export function collectSlugs(nodes) {
  const slugs = []
  for (const node of nodes) {
    if (node.slug) slugs.push(node.slug)
    if (node.children) slugs.push(...collectSlugs(node.children))
  }
  return slugs
}

export function collectBranchKeys(nodes, path = []) {
  const keys = []
  for (const node of nodes) {
    if (!node.children) continue
    const key = [...path, node.name].join('>')
    keys.push(key)
    keys.push(...collectBranchKeys(node.children, [...path, node.name]))
  }
  return keys
}

export function filterCatalog(nodes, query) {
  const text = query.trim().toLowerCase()
  if (!text) return { nodes, openKeys: [] }

  const openKeys = []

  function visit(list, path) {
    const kept = []
    for (const node of list) {
      const key = [...path, node.name].join('>')
      const nameMatches = node.name.toLowerCase().includes(text)
      if (node.children) {
        const children = visit(node.children, [...path, node.name])
        if (nameMatches || children.length > 0) {
          kept.push({ ...node, children: nameMatches ? node.children : children })
          if (children.length > 0 || nameMatches) openKeys.push(key)
        }
      } else if (nameMatches) {
        kept.push(node)
      }
    }
    return kept
  }

  return { nodes: visit(nodes, []), openKeys }
}
