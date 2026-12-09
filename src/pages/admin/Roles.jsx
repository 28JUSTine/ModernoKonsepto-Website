import { useMemo, useState } from 'react'
import Pager from '../../components/Pager'
import Field from '../../components/forms/Field'
import { ErrorMessage, Loading } from '../../components/Status'
import { useApi } from '../../hooks/useApi'
import { apiDelete, apiPost, apiPut } from '../../lib/api'

const GROUP_LABELS = {
  overview: 'Overview',
  accounts: 'Accounts',
  materials: 'Materials',
  categories: 'Categories',
  fees: 'Fees',
  payments: 'Payment modes',
  pages: 'Pages and delivery',
  orders: 'Orders',
  quotations: 'Quotations',
  partnerships: 'Partnerships',
  portfolio: 'Portfolio',
  reports: 'Reports',
}

function initials(name) {
  const parts = name.split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'R'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return parts.slice(0, 2).map((part) => part[0]).join('').toUpperCase()
}

function grouped(permissions) {
  const groups = []
  for (const item of permissions) {
    const key = item.key.split('.')[0]
    const found = groups.find((group) => group.key === key)
    if (found) found.items.push(item)
    else groups.push({ key, label: GROUP_LABELS[key] || key, items: [item] })
  }
  return groups
}

export default function Roles() {
  const [reload, setReload] = useState(0)
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [editor, setEditor] = useState(null)
  const [error, setError] = useState('')
  const result = useApi(`/api/admin/roles?reload=${reload}`)

  const roles = result.data?.roles ?? []
  const permissions = result.data?.permissions ?? []
  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return roles.filter((role) => !needle || role.name.toLowerCase().includes(needle))
  }, [roles, query])
  const rows = visible.slice((page - 1) * 10, page * 10)

  function refresh() {
    setEditor(null)
    setReload((current) => current + 1)
  }

  async function remove(role) {
    if (!window.confirm(`Delete the ${role.name} role?`)) return
    setError('')
    try {
      await apiDelete(`/api/admin/roles/${role.id}`)
      refresh()
    } catch (err) {
      setError(err.message)
    }
  }

  if (result.loading && !result.data) return <Loading />
  if (result.error) return <ErrorMessage error={result.error} />

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-medium">Roles</h2>
          <p className="mt-1 text-sm text-neutral-600">Choose the tasks each role can open. Sign up still creates a buyer.</p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setEditor({ id: null, name: '', permissions: [] })}
        >
          Add role
        </button>
      </div>

      <input
        type="search"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value)
          setPage(1)
        }}
        placeholder="Search roles"
        className="input mt-4 sm:max-w-xs"
        aria-label="Search roles"
      />

      {editor && (
        <RoleEditor
          role={editor}
          permissions={permissions}
          onCancel={() => setEditor(null)}
          onSaved={refresh}
        />
      )}
      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-neutral-200 text-xs tracking-wider text-neutral-500 uppercase">
            <tr>
              <th className="py-3 pr-4 font-medium">Role name</th>
              <th className="py-3 pr-4 font-medium">Permissions</th>
              <th className="py-3 font-medium"> </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((role) => (
              <tr key={role.id} className="border-b border-neutral-100 align-top">
                <td className="py-4 pr-4">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-ink text-xs font-medium text-white">
                      {initials(role.name)}
                    </span>
                    <span className="font-medium">{role.name}</span>
                  </div>
                </td>
                <td className="py-4 pr-4">
                  <div className="flex flex-wrap gap-2">
                    {role.permissions.length === 0 && <span className="text-neutral-500">No admin tasks</span>}
                    {role.permissions.map((key) => (
                      <span key={key} className="rounded-full bg-brand-100 px-2 py-1 text-xs">{key}</span>
                    ))}
                  </div>
                </td>
                <td className="py-4 text-right whitespace-nowrap">
                  {!role.locked && (
                    <button
                      type="button"
                      className="underline decoration-brand-500 decoration-2 underline-offset-4"
                      onClick={() => setEditor({ id: role.id, name: role.name, permissions: role.permissions })}
                    >
                      Edit
                    </button>
                  )}
                  {!role.built_in && (
                    <button type="button" className="ml-4 text-red-600" onClick={() => remove(role)}>Delete</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className="py-10 text-center text-neutral-500">No roles match that search.</p>}
      </div>
      <Pager page={page} total={visible.length} onPage={setPage} />
    </div>
  )
}

function RoleEditor({ role, permissions, onCancel, onSaved }) {
  const [name, setName] = useState(role.name)
  const [selected, setSelected] = useState(() => new Set(role.permissions))
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const groups = grouped(permissions)

  function toggle(key) {
    setSelected((current) => {
      const next = new Set(current)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  async function save(event) {
    event.preventDefault()
    if (name.trim().length < 2) {
      setError('Enter a role name.')
      return
    }
    setError('')
    setSaving(true)
    const body = { name: name.trim(), permissions: [...selected] }
    try {
      if (role.id) await apiPut(`/api/admin/roles/${role.id}`, body)
      else await apiPost('/api/admin/roles', body)
      onSaved()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={save} className="mt-6 grid gap-4 rounded-2xl border border-neutral-200 p-5">
      <h3 className="text-lg font-medium">{role.id ? `Edit ${role.name}` : 'Add role'}</h3>
      <Field label="Role name" name="role-name">
        <input id="role-name" className="input max-w-md" value={name} onChange={(event) => setName(event.target.value)} />
      </Field>
      <div className="grid gap-4">
        {groups.map((group) => (
          <fieldset key={group.key} className="grid gap-2">
            <legend className="text-sm font-medium">{group.label}</legend>
            <div className="flex flex-wrap gap-3">
              {group.items.map((item) => (
                <label key={item.key} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={selected.has(item.key)}
                    onChange={() => toggle(item.key)}
                  />
                  {item.label}
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-3">
        <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save role'}</button>
        <button type="button" className="btn btn-outline" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  )
}
