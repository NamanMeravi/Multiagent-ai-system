import { Link } from 'react-router'
import { useAuth } from '@/hooks/useAuth'
import { ROUTES } from '@/constants/routes'
import { AGENTS } from '@/constants/agents'

const DashboardPage = () => {
  const { user } = useAuth()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Welcome back, {user?.username}.</p>
      </div>

      <section className="rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-800">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Your account</h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">Username</dt>
            <dd className="mt-1 text-sm text-slate-900 dark:text-slate-100">{user?.username}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">Email</dt>
            <dd className="mt-1 text-sm text-slate-900 dark:text-slate-100">{user?.email}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">User ID</dt>
            <dd className="mt-1 truncate font-mono text-sm text-slate-900 dark:text-slate-100">{user?.id}</dd>
          </div>
        </dl>
      </section>

      <section className="rounded-2xl bg-white dark:bg-slate-900 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-800">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Your agents</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Ask a question in the chat. The router agent picks the right specialist for you.
            </p>
          </div>
          <Link
            to={ROUTES.CHAT}
            className="rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
          >
            Start a chat
          </Link>
        </div>

        <ul className="mt-5 grid gap-3 sm:grid-cols-3">
          {Object.entries(AGENTS).map(([key, agent]) => (
            <li key={key} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
              <span className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                <span className={`h-2 w-2 rounded-full ${agent.dotClass}`} />
                {agent.label}
              </span>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{agent.description}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

export default DashboardPage
