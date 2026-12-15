// The agents behind the router in the agent service, with how they're shown in the UI.
// Keys match the `agent` field the backend stores on assistant messages.
export const AGENTS = {
  chat: {
    label: 'Chat',
    description: 'Everyday questions, explanations and ideas',
    badgeClass: 'bg-slate-100 text-slate-700 ring-slate-200',
    dotClass: 'bg-slate-500',
    example: 'Explain how microservices differ from a monolith',
  },
  search: {
    label: 'Search',
    description: 'Up-to-date answers from the web, with sources',
    badgeClass: 'bg-sky-50 text-sky-700 ring-sky-200',
    dotClass: 'bg-sky-500',
    example: 'What are the latest developments in AI this week?',
  },
  coding: {
    label: 'Coding',
    description: 'Write, explain and debug code',
    badgeClass: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    dotClass: 'bg-emerald-500',
    example: 'Write a JavaScript debounce function with an example',
  },
}

export const getAgent = (key) => AGENTS[key] ?? AGENTS.chat
