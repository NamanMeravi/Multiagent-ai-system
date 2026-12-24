import { useEffect, useState } from 'react'

// Steps shown while the backend works; the last one stays until the answer arrives
const STEPS = [
  { after: 0, text: 'Routing your request to the right agent…' },
  { after: 4000, text: 'The agent is working on it…' },
  { after: 15000, text: 'Still working. Some answers can take up to a minute…' },
]

const ThinkingIndicator = () => {
  const [step, setStep] = useState(0)

  useEffect(() => {
    const timers = STEPS.slice(1).map((s, i) => setTimeout(() => setStep(i + 1), s.after))
    return () => timers.forEach(clearTimeout)
  }, [])

  return (
    <div className="flex gap-3" role="status" aria-live="polite">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-600 text-xs font-bold text-white">
        AI
      </span>
      <div className="flex items-center gap-3 rounded-2xl rounded-tl-md bg-white dark:bg-slate-900 px-4 py-3 text-sm text-slate-500 dark:text-slate-400 shadow-sm ring-1 ring-slate-200 dark:ring-slate-800">
        <span className="flex gap-1" aria-hidden="true">
          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-500 [animation-delay:-0.3s]" />
          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-500 [animation-delay:-0.15s]" />
          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-500" />
        </span>
        {STEPS[step].text}
      </div>
    </div>
  )
}

export default ThinkingIndicator
