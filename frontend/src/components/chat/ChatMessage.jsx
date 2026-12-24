import AgentBadge from './AgentBadge'
import MarkdownContent from './MarkdownContent'
import SourcesList from './SourcesList'

const ChatMessage = ({ message }) => {
  if (message.role === 'user') {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-brand-600 px-4 py-2.5 text-sm text-white shadow-sm">
          {message.content}
        </div>
      </div>
    )
  }

  return (
    <div className="flex gap-3">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-600 text-xs font-bold text-white">
        AI
      </span>
      <div className="min-w-0 max-w-[85%] flex-1">
        {message.agent && (
          <div className="mb-1.5">
            <AgentBadge agent={message.agent} />
          </div>
        )}
        <div className="rounded-2xl rounded-tl-md bg-white dark:bg-slate-900 px-4 py-3 shadow-sm ring-1 ring-slate-200 dark:ring-slate-800">
          <MarkdownContent>{message.content}</MarkdownContent>

          {message.sources?.length > 0 && <SourcesList sources={message.sources} />}
        </div>
      </div>
    </div>
  )
}

export default ChatMessage
