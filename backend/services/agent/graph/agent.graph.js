import { StateGraph, StateSchema, START, END } from '@langchain/langgraph'
import { z } from 'zod'
import { agents } from '../agents/index.js'
import { routeQuery } from '../router/router.js'

// The workflow:
//
//                       ┌─> chat   ─┐
//   START ──> router ───┼─> coding ─┼──> END
//                       └─> search ─┘

// Shared by every node. A node reads what it needs and returns only the keys it changes.
const State = new StateSchema({
    // Input: the conversation, ending with the new user message
    messages: z.array(z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string()
    })),
    // Set by the router node
    agent: z.string().optional(),
    reason: z.string().optional(),
    // Set by the agent node that ran
    content: z.string().optional(),
    sources: z.array(z.object({ title: z.string(), url: z.string() })).optional()
})

const agentNames = Object.keys(agents)

const builder = new StateGraph(State)
    .addNode('router', ({ messages }) => routeQuery(messages))
    .addEdge(START, 'router')
    // The router's choice is the name of the next node
    .addConditionalEdges('router', ({ agent }) => agent, agentNames)

// One node per agent, named after it. Each runs once and ends the workflow.
for (const name of agentNames) {
    builder
        .addNode(name, ({ messages }) => agents[name].run({ messages }))
        .addEdge(name, END)
}

// Built once at startup, then used for every request
export const agentGraph = builder.compile()
