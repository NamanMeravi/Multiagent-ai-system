import { GoogleGenAI } from '@google/genai'
import { z } from 'zod'

// One Gemini client for the whole service. Reads GEMINI_API_KEY from .env
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })

// GEMINI_MODEL answers. When it is overloaded or over its quota, the models in
// GEMINI_FALLBACK_MODELS (optional, comma-separated) are tried in order.
const MODELS = [
    process.env.GEMINI_MODEL || 'gemini-3.8-flash',
    ...(process.env.GEMINI_FALLBACK_MODELS ?? '').split(',').map((name) => name.trim())
].filter(Boolean)

// After a model fails, skip it for a while instead of waiting for it on every call
const COOLDOWN_MS = 5 * 60_000
const unavailableUntil = new Map()

// Stop the tool loop if the model keeps calling tools
const MAX_TOOL_ROUNDS = 5

// Without a timeout a busy model can hang for minutes. The frontend gives up after 3.
const ANSWER_TIMEOUT_MS = 60_000
export const ROUTER_TIMEOUT_MS = 15_000

// Overloaded (503), too slow (504 or our own timeout), over the quota (429) or broken (500, 502)
const isUnavailable = (error) =>
    [429, 500, 502, 503, 504].includes(error.status) || ['AbortError', 'TimeoutError'].includes(error.name)

// Every Gemini call goes through here: time limit, fallback models, readable errors
const generate = async ({ timeout = ANSWER_TIMEOUT_MS, config, ...request }) => {
    const ready = MODELS.filter((model) => (unavailableUntil.get(model) ?? 0) < Date.now())

    // If every model is cooling down, try them all anyway
    for (const model of ready.length ? ready : MODELS) {
        try {
            const res = await ai.models.generateContent({
                model,
                ...request,
                config: { ...config, httpOptions: { timeout } }
            })
            unavailableUntil.delete(model)
            return res
        } catch (error) {
            if (!isUnavailable(error)) throw error
            console.log(`gemini (${model}) unavailable:`, error.status ?? error.name)
            unavailableUntil.set(model, Date.now() + COOLDOWN_MS)
        }
    }

    // `expose`: the error handler in index.js may show this message to the user
    throw Object.assign(new Error('The AI model is busy right now. Please try again in a moment.'), {
        status: 503,
        expose: true
    })
}

// Our history ({ role: 'user' | 'assistant', content }) -> Gemini's format
const toContents = (messages) =>
    messages.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }]
    }))

// 1. Plain text answer (chat agent, coding agent)
export const generateText = async ({ system, messages }) => {
    const res = await generate({
        contents: toContents(messages),
        config: { systemInstruction: system }
    })
    return res.text ?? ''
}

// 2. Structured output: the reply is JSON that must match a zod schema (router, pdf, ppt)
export const generateObject = async ({ system, messages, schema, timeout }) => {
    const res = await generate({
        contents: toContents(messages),
        timeout,
        config: {
            systemInstruction: system,
            responseMimeType: 'application/json',
            responseJsonSchema: z.toJSONSchema(schema)
        }
    })
    // Gemini follows the schema, zod double-checks it
    return schema.parse(JSON.parse(res.text))
}

// 3. Answer that may call tools first (search agent)
//    Returns the final text plus every source the tools found
export const generateWithTools = async ({ system, messages, tools }) => {
    const contents = toContents(messages)
    const sources = []

    const config = {
        systemInstruction: system,
        tools: [{
            functionDeclarations: tools.map((t) => ({
                name: t.name,
                description: t.description,
                parametersJsonSchema: z.toJSONSchema(t.schema, { io: 'input' })
            }))
        }]
    }

    for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
        const res = await generate({ contents, config })

        const calls = res.functionCalls ?? []
        if (calls.length === 0) {
            return { text: res.text ?? '', sources }
        }

        // Keep the model's turn exactly as sent (it carries the tool calls)
        contents.push(res.candidates[0].content)

        // Run each requested tool and send its result back to the model
        const parts = []
        for (const call of calls) {
            const tool = tools.find((t) => t.name === call.name)
            let output
            try {
                // The tool adds what it finds to `sources`, so numbering continues across calls
                output = { content: await tool.run(call.args, { sources }) }
            } catch (error) {
                // Let the model see the failure and answer anyway
                output = { error: error.message }
            }
            parts.push({ functionResponse: { id: call.id, name: call.name, response: output } })
        }
        contents.push({ role: 'user', parts })
    }

    throw new Error('Too many tool calls')
}
