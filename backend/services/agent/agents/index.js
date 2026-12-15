import { chatAgent } from './chat.agent.js'
import { searchAgent } from './search.agent.js'
import { codingAgent } from './coding.agent.js'
import { pdfAgent } from './pdf.agent.js'
import { pptAgent } from './ppt.agent.js'

// Every agent the router can pick, by name. The names must also be in the
// chat service's AGENTS list (message.model.js).
export const agents = {
    [chatAgent.name]: chatAgent,
    [searchAgent.name]: searchAgent,
    [codingAgent.name]: codingAgent,
    [pdfAgent.name]: pdfAgent,
    [pptAgent.name]: pptAgent
}
