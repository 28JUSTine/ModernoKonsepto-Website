import { useEffect, useMemo, useRef, useState } from 'react'

function materialLabel(item) {
  const shade = item.shade ? ` — ${item.shade}` : ''
  const warehouse = item.warehouse ? ` · ${item.warehouse}` : ''
  const code = item.internal_code ? ` · ${item.internal_code}` : ''
  return `${item.name}${shade}${warehouse}${code}`
}

function groupMaterials(materials) {
  const sorted = [...materials].sort((left, right) => {
    const byCategory = (left.category_name || '').localeCompare(right.category_name || '')
    if (byCategory !== 0) return byCategory
    const byGroup = (left.subcategory || '').localeCompare(right.subcategory || '')
    if (byGroup !== 0) return byGroup
    return left.name.localeCompare(right.name)
  })

  const names = []
  const byName = new Map()
  for (const item of sorted) {
    const name = item.subcategory
      ? `${item.category_name || 'Other'} / ${item.subcategory}`
      : (item.category_name || 'Other')
    if (!byName.has(name)) {
      names.push(name)
      byName.set(name, [])
    }
    byName.get(name).push(item)
  }
  return { names, byName }
}

export default function MaterialPicker({ materials, value, onChange, disabled, lineNumber }) {
  const groups = useMemo(() => groupMaterials(materials), [materials])
  const selected = materials.find((item) => String(item.id) === String(value))
  const box = useRef(null)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [categoryName, setCategoryName] = useState('')
  const [menuStyle, setMenuStyle] = useState(null)

  function placeMenu() {
    const rect = box.current?.getBoundingClientRect()
    if (!rect) return
    const spaceBelow = window.innerHeight - rect.bottom
    const openUp = spaceBelow < 220 && rect.top > spaceBelow
    setMenuStyle({
      position: 'fixed',
      left: rect.left,
      width: rect.width,
      zIndex: 70,
      top: openUp ? 'auto' : rect.bottom + 4,
      bottom: openUp ? window.innerHeight - rect.top + 4 : 'auto',
    })
  }

  useEffect(() => {
    if (!open) return undefined
    placeMenu()
    window.addEventListener('scroll', placeMenu, true)
    window.addEventListener('resize', placeMenu)
    return () => {
      window.removeEventListener('scroll', placeMenu, true)
      window.removeEventListener('resize', placeMenu)
    }
  }, [open])

  const needle = query.trim().toLowerCase()
  const matches = needle
    ? materials.filter((item) => `${item.name} ${item.shade || ''} ${item.warehouse || ''} ${item.internal_code || ''} ${item.category_name || ''} ${item.subcategory || ''}`.toLowerCase().includes(needle))
    : []
  const materialsInCategory = categoryName ? groups.byName.get(categoryName) || [] : []

  function choose(item) {
    onChange(String(item.id))
    setQuery('')
    setCategoryName('')
    setOpen(false)
  }

  return (
    <div className="relative" ref={box}>
      <input
        className="input"
        aria-label={`Material ${lineNumber}`}
        placeholder="Search or choose a material"
        disabled={disabled}
        value={open ? query : (selected ? materialLabel(selected) : '')}
        onFocus={() => {
          placeMenu()
          setOpen(true)
          setQuery('')
          setCategoryName('')
        }}
        onChange={(event) => {
          setQuery(event.target.value)
          setCategoryName('')
          setOpen(true)
        }}
        onBlur={() => setOpen(false)}
      />
      {open && !disabled && menuStyle && (
        <div className="max-h-64 overflow-y-auto rounded-xl border border-neutral-200 bg-white shadow-lg" style={menuStyle}>
          {needle && matches.length === 0 && (
            <p className="px-3 py-2 text-sm text-neutral-600">No materials match that search.</p>
          )}
          {needle && matches.map((item) => (
            <button
              key={item.id}
              type="button"
              className="block w-full px-3 py-2 text-left text-sm hover:bg-brand-100"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(item)}
            >
              {materialLabel(item)}
            </button>
          ))}
          {!needle && !categoryName && groups.names.map((name) => (
            <button
              key={name}
              type="button"
              className="block w-full px-3 py-2 text-left text-sm font-medium hover:bg-brand-100"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => setCategoryName(name)}
            >
              {name}
            </button>
          ))}
          {!needle && categoryName && (
            <>
              <button
                type="button"
                className="block w-full border-b border-neutral-100 px-3 py-2 text-left text-sm text-neutral-600 hover:bg-brand-100"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => setCategoryName('')}
              >
                Categories
              </button>
              {materialsInCategory.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="block w-full px-3 py-2 text-left text-sm hover:bg-brand-100"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => choose(item)}
                >
                  {materialLabel(item)}
                </button>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  )
}
