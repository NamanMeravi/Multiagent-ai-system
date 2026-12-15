import { chatAgent } from './chat.agent.js'
import { codingAgent } from './coding.agent.js'
import { searchAgent } from './search.agent.js'

// Every agent the router can pick, by name. Each one becomes a node in the graph
// (agent.graph.js). To add one: add it here, describe it in the router prompt, and
// add its name to the chat service's AGENTS list (message.model.js).
export const agents = {
    [chatAgent.name]: chatAgent,
    [codingAgent.name]: codingAgent,
    [searchAgent.name]: searchAgent
}
