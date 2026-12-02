import { useEffect, useMemo, useState } from 'react'
import { buildCatalog } from '../lib/catalogTree'

function walk(nodes, trail, into) {
  for (const node of nodes) {
    if (node.slug) {
      into.push({ slug: node.slug, trail })
    } else if (node.children) {
      walk(node.children, [...trail, node.name], into)
    }
  }
}

function placeMaterials(materials) {
  const catalog = buildCatalog(materials)
  const rows = []
  walk(catalog.Indoor, [], rows)
  walk(catalog.Outdoor, [], rows)
  const bySlug = new Map(materials.map((item) => [item.slug, item]))
  return rows.map((row) => {
    const material = bySlug.get(row.slug)
    const category = row.trail[0] || 'Other'
    const subcategory = row.trail.slice(1).join(' / ') || category
    return { ...material, category, subcategory }
  })
}

function unique(items, field, match) {
  const names = []
  for (const item of items) {
    if (match && !match(item)) continue
    if (!names.includes(item[field])) names.push(item[field])
  }
  return names
}

export default function MaterialPicker({ materials, value, onChange, disabled, lineNumber }) {
  const placed = useMemo(() => placeMaterials(materials), [materials])
  const selected = placed.find((item) => String(item.id) === String(value))
  const [category, setCategory] = useState(selected?.category || '')
  const [subcategory, setSubcategory] = useState(selected?.subcategory || '')
  const [query, setQuery] = useState('')

  useEffect(() => {
    if (!selected) return
    setCategory(selected.category)
    setSubcategory(selected.subcategory)
  }, [selected])

  const categories = unique(placed, 'category')
  const subcategories = unique(placed, 'subcategory', (item) => item.category === category)
  const choices = placed.filter((item) => item.category === category && item.subcategory === subcategory)
  const needle = query.trim().toLowerCase()
  const matches = needle
    ? placed
        .filter((item) => `${item.name} ${item.category} ${item.subcategory}`.toLowerCase().includes(needle))
        .slice(0, 8)
    : []

  function chooseCategory(next) {
    const nextSubs = unique(placed, 'subcategory', (item) => item.category === next)
    setCategory(next)
    setSubcategory(nextSubs.length === 1 ? nextSubs[0] : '')
    onChange('')
  }

  function chooseSubcategory(next) {
    setSubcategory(next)
    onChange('')
  }

  function chooseMatch(item) {
    setCategory(item.category)
    setSubcategory(item.subcategory)
    setQuery('')
    onChange(String(item.id))
  }

  return (
    <div className="grid gap-2">
      <input
        className="input"
        aria-label={`Search material ${lineNumber}`}
        placeholder="Search or type a material"
        value={query}
        disabled={disabled}
        onChange={(event) => setQuery(event.target.value)}
      />
      {needle && matches.length === 0 && <p className="text-sm text-neutral-600">No materials match that search.</p>}
      {matches.length > 0 && (
        <ul className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
          {matches.map((item) => (
            <li key={item.id} className="border-b border-neutral-100 last:border-b-0">
              <button
                type="button"
                className="w-full px-3 py-2 text-left text-sm hover:bg-brand-100"
                disabled={disabled}
                onClick={() => chooseMatch(item)}
              >
                {item.category} / {item.subcategory} / {item.name}
              </button>
            </li>
          ))}
        </ul>
      )}
      <select
        className="input"
        aria-label={`Category ${lineNumber}`}
        value={category}
        disabled={disabled}
        onChange={(event) => chooseCategory(event.target.value)}
      >
        <option value="">Select a category</option>
        {categories.map((name) => (
          <option key={name} value={name}>{name}</option>
        ))}
      </select>
      <select
        className="input"
        aria-label={`Subcategory ${lineNumber}`}
        value={subcategory}
        disabled={disabled || !category}
        onChange={(event) => chooseSubcategory(event.target.value)}
      >
        <option value="">Select a subcategory</option>
        {subcategories.map((name) => (
          <option key={name} value={name}>{name}</option>
        ))}
      </select>
      <select
        className="input"
        aria-label={`Material ${lineNumber}`}
        value={choices.some((item) => String(item.id) === String(value)) ? value : ''}
        disabled={disabled || !subcategory}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">Select a material</option>
        {choices.map((item) => (
          <option key={item.id} value={String(item.id)}>{item.name}</option>
        ))}
      </select>
    </div>
  )
}
