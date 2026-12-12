import { agentService } from '@/services/agent.service'

const FILE_STYLES = {
  pdf: { label: 'PDF', className: 'bg-rose-100 text-rose-700' },
  pptx: { label: 'PPTX', className: 'bg-amber-100 text-amber-700' },
}

// Download card for a PDF / deck produced by an agent
const FileAttachment = ({ file }) => {
  const style = FILE_STYLES[file.type] ?? FILE_STYLES.pdf

  return (
    <a
      href={agentService.getFileUrl(file)}
      download={file.filename}
      className="group flex max-w-sm items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 transition hover:border-brand-500 hover:shadow-sm"
    >
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[10px] font-bold ${style.className}`}>
        {style.label}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium text-slate-900">{file.filename}</span>
        <span className="block text-xs text-slate-500">Click to download</span>
      </span>
      <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5 text-slate-400 group-hover:text-brand-600" aria-hidden="true">
        <path d="M10.75 2.75a.75.75 0 0 0-1.5 0v8.614L6.295 8.235a.75.75 0 1 0-1.09 1.03l4.25 4.5a.75.75 0 0 0 1.09 0l4.25-4.5a.75.75 0 0 0-1.09-1.03l-2.955 3.129V2.75Z" />
        <path d="M3.5 12.75a.75.75 0 0 0-1.5 0v2.5A2.75 2.75 0 0 0 4.75 18h10.5A2.75 2.75 0 0 0 18 15.25v-2.5a.75.75 0 0 0-1.5 0v2.5c0 .69-.56 1.25-1.25 1.25H4.75c-.69 0-1.25-.56-1.25-1.25v-2.5Z" />
      </svg>
    </a>
  )
}

export default FileAttachment
