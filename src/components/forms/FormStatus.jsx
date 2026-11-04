import { CircleCheck, CircleAlert } from 'lucide-react'

export default function FormStatus({ status }) {
  if (!status) return null
  const success = status.type === 'success'
  const Icon = success ? CircleCheck : CircleAlert

  return (
    <div
      role="status"
      className={`flex items-start gap-2 rounded-md px-4 py-3 text-sm ${success ? 'bg-brand-50 text-brand-800' : 'bg-red-50 text-red-700'}`}
    >
      <Icon className="mt-0.5 size-4 shrink-0" />
      <span>{status.message}</span>
    </div>
  )
}
