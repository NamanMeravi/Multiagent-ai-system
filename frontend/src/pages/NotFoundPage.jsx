import { Link } from 'react-router'
import { ROUTES } from '@/constants/routes'

const NotFoundPage = () => (
  <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
    <p className="text-sm font-semibold text-brand-600 dark:text-brand-400">404</p>
    <h1 className="mt-2 text-3xl font-bold text-slate-900 dark:text-slate-100">Page not found</h1>
    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">The page you&apos;re looking for doesn&apos;t exist.</p>
    <Link
      to={ROUTES.HOME}
      className="mt-6 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
    >
      Go home
    </Link>
  </div>
)

export default NotFoundPage
