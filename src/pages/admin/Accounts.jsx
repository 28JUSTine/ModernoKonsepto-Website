import { useState } from 'react'
import { Link } from 'react-router'
import Pager from '../../components/Pager'
import { ErrorMessage, Loading } from '../../components/Status'
import { useAuth } from '../../context/AuthContext'
import { useApi } from '../../hooks/useApi'
import { apiDelete } from '../../lib/api'

export default function Accounts() {
  const { user } = useAuth()
  const [page, setPage] = useState(1)
  const [reload, setReload] = useState(0)
  const accounts = useApi(`/api/admin/accounts?page=${page}&reload=${reload}`)
  const [error, setError] = useState('')
  const [tab, setTab] = useState('accounts')

  async function remove(account) {
    if (!window.confirm(`Delete ${account.name}?`)) return
    setError('')
    try {
      await apiDelete(`/api/admin/accounts/${account.id}`)
      setReload((current) => current + 1)
    } catch (err) {
      setError(err.message)
    }
  }

  if (accounts.loading && !accounts.data) return <Loading />
  if (accounts.error) return <ErrorMessage error={accounts.error} />

  const rows = accounts.data?.items ?? []

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-2xl text-sm text-neutral-600">Every account that has signed up, plus the admin accounts. Passwords are not shown.</p>
        <Link to="/admin/accounts/new" className="btn btn-primary">Add account</Link>
      </div>
      <div className="mt-4 flex gap-2">
        <button type="button" className={tab === 'accounts' ? 'rounded-full bg-brand-500 px-4 py-2 text-sm' : 'rounded-full px-4 py-2 text-sm hover:bg-brand-100'} onClick={() => setTab('accounts')}>Accounts</button>
        <button type="button" className={tab === 'location' ? 'rounded-full bg-brand-500 px-4 py-2 text-sm' : 'rounded-full px-4 py-2 text-sm hover:bg-brand-100'} onClick={() => setTab('location')}>Location</button>
      </div>
      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-neutral-200 text-xs tracking-wider text-neutral-500 uppercase">
            <tr>
              <th className="py-3 pr-4 font-medium">Name</th>
              <th className="py-3 pr-4 font-medium">Email</th>
              <th className="py-3 pr-4 font-medium">Phone</th>
              {tab === 'location' && <th className="py-3 pr-4 font-medium">Location</th>}
              {tab === 'accounts' && <th className="py-3 pr-4 font-medium">Birth date</th>}
              <th className="py-3 pr-4 font-medium">Role</th>
              <th className="py-3 font-medium"> </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((account) => (
              <tr key={account.id} className="border-b border-neutral-100">
                <td className="py-3 pr-4 font-medium">
                  {account.name}
                  {user?.id === account.id && <span className="ml-2 text-neutral-500">You</span>}
                </td>
                <td className="py-3 pr-4">{account.email}</td>
                <td className="py-3 pr-4">{account.phone}</td>
                {tab === 'location' && <td className="py-3 pr-4">{account.location || 'Not set'}</td>}
                {tab === 'accounts' && <td className="py-3 pr-4">{account.birth_date}</td>}
                <td className="py-3 pr-4">{account.role_name || account.role}</td>
                <td className="py-3 text-right whitespace-nowrap">
                  <Link to={`/admin/accounts/${account.id}`} className="underline decoration-brand-500 decoration-2 underline-offset-4">Edit</Link>
                  {user?.id !== account.id && (
                    <button type="button" onClick={() => remove(account)} className="ml-4 text-red-600">Delete</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pager page={page} total={accounts.data?.total ?? 0} onPage={setPage} />
    </div>
  )
}
