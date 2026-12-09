export const PRINT_NOTE_LIMIT = 400

export function withNotes(path, notes) {
  const text = notes.trim().slice(0, PRINT_NOTE_LIMIT)
  const join = path.includes('?') ? '&' : '?'
  return `${path}${join}notes=${encodeURIComponent(text)}`
}
