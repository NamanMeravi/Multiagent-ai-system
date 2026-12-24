import { Outlet } from 'react-router'
import ThemeToggle from '@/components/common/ThemeToggle'

// Centered card layout used by the login and signup pages
const AuthLayout = () => (
  <div className="relative flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-50 dark:from-slate-900 via-white dark:via-slate-950 to-slate-100 dark:to-slate-950 px-4 py-12">
    <div className="absolute right-4 top-4">
      <ThemeToggle />
    </div>

    <div className="w-full max-w-md">
      <div className="mb-8 flex flex-col items-center text-center">
        <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-600 text-lg font-bold text-white shadow-lg shadow-brand-600/30">
          AI
        </span>
        <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Multi-Agent AI Platform</h1>
      </div>

      <div className="rounded-2xl bg-white dark:bg-slate-900 p-8 shadow-xl shadow-slate-200/60 dark:shadow-black/40 ring-1 ring-slate-200 dark:ring-slate-800">
        <Outlet />
      </div>
    </div>
  </div>
)

export default AuthLayout
