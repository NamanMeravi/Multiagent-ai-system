const STYLES = {
  error: 'bg-red-50 dark:bg-red-500/15 text-red-700 dark:text-red-300 ring-red-200 dark:ring-red-500/30',
  success: 'bg-green-50 dark:bg-green-500/15 text-green-700 dark:text-green-300 ring-green-200 dark:ring-green-500/30',
  info: 'bg-brand-50 dark:bg-brand-500/15 text-brand-700 dark:text-brand-300 ring-brand-100 dark:ring-brand-500/30',
}

const Alert = ({ type = 'error', children }) => {
  if (!children) return null

  return (
    <div role="alert" className={`rounded-lg px-4 py-3 text-sm ring-1 ${STYLES[type]}`}>
      {children}
    </div>
  )
}

export default Alert
