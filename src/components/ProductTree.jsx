import { Link } from 'react-router'
import { leafCount } from '../lib/catalogTree'

function ItemCount({ node }) {
  const count = leafCount(node)
  return (
    <span className="hidden text-xs whitespace-nowrap text-brand-800 sm:inline">
      {count} {count === 1 ? 'item' : 'items'}
    </span>
  )
}

function TreeNodes({ nodes, path, openKeys, onToggle }) {
  return (
    <ul>
      {nodes.map((node) => {
        const nextPath = [...path, node.name]
        const key = nextPath.join('>')
        const open = openKeys.has(key)
        return (
          <li key={key} className="catalog-branch">
            <div className="flex min-h-9 items-center gap-2 rounded-md px-2 py-1 hover:bg-brand-50">
              {node.children ? (
                <button
                  type="button"
                  className={`grid size-6 shrink-0 place-items-center rounded border text-sm ${
                    open ? 'border-brand-500 bg-brand-500 text-ink' : 'border-brand-300 bg-brand-100 text-brand-900'
                  }`}
                  aria-expanded={open}
                  aria-label={`${open ? 'Collapse' : 'Expand'} ${node.name}`}
                  onClick={() => onToggle(key)}
                >
                  {open ? '−' : '+'}
                </button>
              ) : (
                <span className="grid size-6 shrink-0 place-items-center text-brand-800" aria-hidden="true">·</span>
              )}
              {node.slug ? (
                <Link to={`/products/${node.slug}`} className="flex-1 py-1 text-left hover:underline">
                  {node.name}
                </Link>
              ) : (
                <button type="button" className="flex-1 py-1 text-left" onClick={() => onToggle(key)}>
                  {node.name}
                </button>
              )}
              {node.children && <ItemCount node={node} />}
            </div>
            {node.children && open && (
              <TreeNodes nodes={node.children} path={nextPath} openKeys={openKeys} onToggle={onToggle} />
            )}
          </li>
        )
      })}
    </ul>
  )
}

export default function ProductTree({ nodes, openKeys, onToggle }) {
  if (nodes.length === 0) {
    return <p className="text-sm text-neutral-500">No products match this view.</p>
  }

  return (
    <div className="catalog-tree">
      <TreeNodes nodes={nodes} path={[]} openKeys={openKeys} onToggle={onToggle} />
    </div>
  )
}
