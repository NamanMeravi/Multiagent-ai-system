// The agents behind the router in the agent service, with how they're shown in the UI.
// Keys match the `agent` field the backend stores on assistant messages.
export const AGENTS = {
  chat: {
    label: 'Chat',
    description: 'Everyday questions, explanations and ideas',
    badgeClass: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 ring-slate-200 dark:ring-slate-700',
    dotClass: 'bg-slate-500',
    example: 'Explain how microservices differ from a monolith',
  },
  search: {
    label: 'Search',
    description: 'Up-to-date answers from the web, with sources',
    badgeClass: 'bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300 ring-sky-200 dark:ring-sky-500/30',
    dotClass: 'bg-sky-500',
    example: 'What are the latest developments in AI this week?',
  },
  coding: {
    label: 'Coding',
    description: 'Write, explain and debug code',
    badgeClass: 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-emerald-200 dark:ring-emerald-500/30',
    dotClass: 'bg-emerald-500',
    example: 'Write a JavaScript debounce function with an example',
  },
}

export const getAgent = (key) => AGENTS[key] ?? AGENTS.chat
