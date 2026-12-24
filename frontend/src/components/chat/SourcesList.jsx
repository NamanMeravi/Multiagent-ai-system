// Numbered web sources used by the search agent; numbers match the [1], [2] citations
const SourcesList = ({ sources }) => (
  <div className="mt-3 border-t border-slate-100 dark:border-slate-800 pt-3">
    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Sources</p>
    <ol className="space-y-1">
      {sources.map((source, index) => (
        <li key={source.url} className="flex gap-2 text-sm">
          <span className="text-slate-400">[{index + 1}]</span>
          <a
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="truncate text-brand-600 dark:text-brand-400 hover:text-brand-700 dark:hover:text-brand-300 hover:underline"
            title={source.url}
          >
            {source.title}
          </a>
        </li>
      ))}
    </ol>
  </div>
)

export default SourcesList
