export default function Pager({ page, total, onPage, pageSize = 10 }) {
  if (!total || total <= pageSize) return null
  const pages = Math.ceil(total / pageSize)
  const start = (page - 1) * pageSize + 1
  const end = Math.min(page * pageSize, total)

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
      <p className="text-neutral-600">Showing {start}–{end} of {total}</p>
      <div className="flex items-center gap-2">
        <button type="button" className="btn btn-outline" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          Previous
        </button>
        <span>Page {page} of {pages}</span>
        <button type="button" className="btn btn-outline" disabled={page >= pages} onClick={() => onPage(page + 1)}>
          Next
        </button>
      </div>
    </div>
  )
}
