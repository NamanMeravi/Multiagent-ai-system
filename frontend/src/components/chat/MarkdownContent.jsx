import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

// Links in agent answers open in a new tab
const components = {
  a: ({ href, title, children }) => (
    <a href={href} title={title} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  ),
}

// Renders an agent's Markdown answer (headings, lists, tables, code blocks).
// Raw HTML in the text is not rendered, so model output can't inject markup.
const MarkdownContent = ({ children }) => (
  <div className="prose prose-sm prose-slate dark:prose-invert max-w-none prose-pre:bg-slate-900 dark:prose-pre:bg-slate-950 prose-pre:text-slate-100 prose-code:before:content-none prose-code:after:content-none prose-a:text-brand-600 dark:prose-a:text-brand-400">
    <Markdown remarkPlugins={[remarkGfm]} components={components}>
      {children}
    </Markdown>
  </div>
)

export default MarkdownContent
