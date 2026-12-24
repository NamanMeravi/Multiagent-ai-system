import { NavLink } from 'react-router'
import { conversationPath } from '@/constants/routes'
import { formatRelativeTime } from '@/utils/formatDate'
import Spinner from '@/components/ui/Spinner'

// List of the user's conversations, newest activity first
const ConversationSidebar = ({ conversations, isLoading, error, onNewChat, onSelect }) => (
  <aside className="flex h-full w-full flex-col bg-white dark:bg-slate-900">
    <div className="p-3">
      <button
        type="button"
        onClick={onNewChat}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-600 px-3 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
      >
        <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
          <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" />
        </svg>
        New chat
      </button>
    </div>

    <nav className="flex-1 overflow-y-auto px-2 pb-3" aria-label="Conversations">
      {isLoading && (
        <div className="flex justify-center py-6 text-brand-600 dark:text-brand-400">
          <Spinner />
        </div>
      )}

      {!isLoading && error && <p className="px-3 py-4 text-sm text-red-600 dark:text-red-400">{error}</p>}

      {!isLoading && !error && conversations.length === 0 && (
        <p className="px-3 py-4 text-sm text-slate-500 dark:text-slate-400">No conversations yet.</p>
      )}

      <ul className="space-y-0.5">
        {conversations.map((conversation) => (
          <li key={conversation._id}>
            <NavLink
              to={conversationPath(conversation._id)}
              onClick={onSelect}
              className={({ isActive }) =>
                `block rounded-lg px-3 py-2 transition ${
                  isActive ? 'bg-brand-50 dark:bg-brand-500/15 text-brand-700 dark:text-brand-300' : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`
              }
            >
              <span className="block truncate text-sm font-medium">{conversation.title}</span>
              <span className="block text-xs text-slate-400">{formatRelativeTime(conversation.updatedAt)}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  </aside>
)

export default ConversationSidebar
