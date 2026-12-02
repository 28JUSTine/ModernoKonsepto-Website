import { useMemo, useState } from 'react'

function groupMaterials(materials) {
  const sorted = [...materials].sort((left, right) => {
    const byCategory = (left.category_name || '').localeCompare(right.category_name || '')
    if (byCategory !== 0) return byCategory
    return left.name.localeCompare(right.name)
  })

  const names = []
  const byName = new Map()
  for (const item of sorted) {
    const name = item.category_name || 'Other'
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
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [categoryName, setCategoryName] = useState('')

  const needle = query.trim().toLowerCase()
  const matches = needle
    ? materials.filter((item) => `${item.name} ${item.category_name || ''}`.toLowerCase().includes(needle))
    : []
  const materialsInCategory = categoryName ? groups.byName.get(categoryName) || [] : []

  function choose(item) {
    onChange(String(item.id))
    setQuery('')
    setCategoryName('')
    setOpen(false)
  }

  return (
    <div className="relative">
      <input
        className="input"
        aria-label={`Material ${lineNumber}`}
        placeholder="Search or choose a material"
        disabled={disabled}
        value={open ? query : selected?.name || ''}
        onFocus={() => {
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
      {open && !disabled && (
        <div className="absolute z-20 mt-1 max-h-64 w-full overflow-y-auto rounded-xl border border-neutral-200 bg-white shadow-lg">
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
              {item.category_name} / {item.name}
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
                  {item.name}
                </button>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  )
}
