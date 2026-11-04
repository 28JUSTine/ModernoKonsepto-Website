import { LoaderCircle } from 'lucide-react'

export function Loading({ label = 'Loading…' }) {
  return (
    <div className="flex items-center justify-center gap-2 py-20 text-neutral-500">
      <LoaderCircle className="size-5 animate-spin" />
      <span>{label}</span>
    </div>
  )
}

export function ErrorMessage({ error }) {
  return (
    <div className="mx-auto max-w-md rounded-lg border border-red-200 bg-red-50 px-6 py-8 text-center text-red-700">
      <p className="font-medium">We couldn't load this content.</p>
      <p className="mt-1 text-sm">{error?.message || 'Please check your connection and try again.'}</p>
    </div>
  )
}
