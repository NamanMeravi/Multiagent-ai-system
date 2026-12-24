import { AGENTS } from '@/constants/agents'

// Shown in a new chat: what the platform can do, with one example per agent
const EmptyChatState = ({ onPick, disabled }) => (
  <div className="mx-auto flex max-w-2xl flex-col items-center py-10 text-center">
    <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-600 text-lg font-bold text-white shadow-lg shadow-brand-600/30">
      AI
    </span>
    <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">How can the agents help?</h1>
    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
      Ask anything. A router agent sends your request to the right specialist.
    </p>

    <div className="mt-8 grid w-full gap-3 sm:grid-cols-3">
      {Object.entries(AGENTS).map(([key, agent]) => (
        <button
          key={key}
          type="button"
          disabled={disabled}
          onClick={() => onPick(agent.example)}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 text-left transition hover:border-brand-500 hover:shadow-sm disabled:opacity-60"
        >
          <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            <span className={`h-2 w-2 rounded-full ${agent.dotClass}`} />
            {agent.label}
          </span>
          <span className="mt-1.5 block text-sm text-slate-800 dark:text-slate-200">{agent.example}</span>
        </button>
      ))}
    </div>
  </div>
)

export default EmptyChatState
