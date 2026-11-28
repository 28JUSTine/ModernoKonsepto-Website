const GROUP_ORDER = [
  'Wall',
  'Ceiling',
  'Flooring',
  'Divider',
  'MDF',
  'Decking',
  'Fluted Panels',
  'Bamboo',
  'Boards',
  'Stone Finishes',
  'PVC Panel',
  'SPC',
  'Bamboo Flooring',
  'PU',
  'Column Bar',
  'UV Boards',
  'Bamboo Fiber Boards',
  'Flexistone',
  'Seamless',
  'V Groove',
  '3 in 1',
]

function groupsFor(product) {
  const slug = product.slug
  const name = product.name.toLowerCase()

  if (slug.startsWith('uv-board')) return ['Wall', 'Boards', 'UV Boards']
  if (slug.startsWith('bamboo-fiber')) return ['Wall', 'Boards', 'Bamboo Fiber Boards']
  if (slug === 'bamboo-wall-cladding') return ['Wall', 'Bamboo']
  if (slug.startsWith('flexistone')) return ['Wall', 'Stone Finishes', 'Flexistone']
  if (slug.startsWith('pvc-ceiling')) return ['Ceiling', 'PVC Panel', ceilingType(name)].filter(Boolean)
  if (slug.startsWith('spc-flooring')) return ['Flooring', 'SPC']
  if (slug.startsWith('bamboo-flooring')) return ['Flooring', 'Bamboo Flooring']
  if (slug === 'pu-divider') return ['Divider', 'PU']
  if (slug.startsWith('mdf-')) return ['MDF']
  if (slug === 'outdoor-column-bar') return ['Divider', 'Column Bar']
  if (slug === 'outdoor-decking') return ['Decking']
  if (slug.startsWith('outdoor-')) return ['Wall', 'Fluted Panels']
  if (product.category === 'fluted-panel') return ['Wall', 'Fluted Panels']
  return ['Other']
}

function ceilingType(name) {
  if (name.includes('seamless')) return 'Seamless'
  if (name.includes('v-groove') || name.includes('v groove')) return 'V Groove'
  if (name.includes('3-in-1') || name.includes('3 in 1')) return '3 in 1'
  return ''
}

function sectionFor(product) {
  const slug = product.slug
  if (slug.startsWith('outdoor-')) return 'Outdoor'
  return 'Indoor'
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
    const destination = sectionFor(product) === 'Outdoor' ? outdoor : indoor
    addProduct(destination, groupsFor(product), product)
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
