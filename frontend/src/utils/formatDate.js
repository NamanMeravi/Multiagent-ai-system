const formatter = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' })

const UNITS = [
  ['year', 365 * 24 * 60 * 60],
  ['month', 30 * 24 * 60 * 60],
  ['week', 7 * 24 * 60 * 60],
  ['day', 24 * 60 * 60],
  ['hour', 60 * 60],
  ['minute', 60],
]

// "just now", "5 minutes ago", "yesterday", "3 weeks ago"
export const formatRelativeTime = (date) => {
  const seconds = Math.round((new Date(date).getTime() - Date.now()) / 1000)
  if (Number.isNaN(seconds)) return ''

  for (const [unit, unitSeconds] of UNITS) {
    if (Math.abs(seconds) >= unitSeconds) {
      return formatter.format(Math.round(seconds / unitSeconds), unit)
    }
  }
  return 'just now'
}
