const STYLES = {
  error: 'bg-red-50 text-red-700 ring-red-200',
  success: 'bg-green-50 text-green-700 ring-green-200',
  info: 'bg-brand-50 text-brand-700 ring-brand-100',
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
