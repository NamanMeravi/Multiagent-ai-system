import { Outlet } from 'react-router'

// Centered card layout used by the login and signup pages
const AuthLayout = () => (
  <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-50 via-white to-slate-100 px-4 py-12">
    <div className="w-full max-w-md">
      <div className="mb-8 flex flex-col items-center text-center">
        <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-600 text-lg font-bold text-white shadow-lg shadow-brand-600/30">
          AI
        </span>
        <h1 className="text-xl font-semibold text-slate-900">Multi-Agent AI Platform</h1>
      </div>

      <div className="rounded-2xl bg-white p-8 shadow-xl shadow-slate-200/60 ring-1 ring-slate-200">
        <Outlet />
      </div>
    </div>
  </div>
)

export default AuthLayout
