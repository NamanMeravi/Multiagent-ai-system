import { getAgent } from '@/constants/agents'

// Small pill showing which agent answered, e.g. "● Search agent"
const AgentBadge = ({ agent }) => {
  const { label, badgeClass, dotClass } = getAgent(agent)

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${badgeClass}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} />
      {label} agent
    </span>
  )
}

export default AgentBadge
