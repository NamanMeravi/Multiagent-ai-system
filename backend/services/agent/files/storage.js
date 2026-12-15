import { randomUUID } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

// Generated files live in  storage/<userId>/<fileId>  (git-ignored).
// The user id is part of the path, so a user can only ever reach their own files.
const STORAGE_DIR = fileURLToPath(new URL('../storage', import.meta.url))

const USER_ID = /^[a-f\d]{24}$/i
const FILE_ID = /^[a-f\d-]{36}\.(pdf|pptx)$/

// "Solar Energy: Pros & Cons" -> "solar-energy-pros-cons.pdf"
const toFilename = (title, type) => {
    const name = title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 60)
    return `${name || 'document'}.${type}`
}

// Absolute path, or null if an id is not one we could have created (e.g. "../../.env")
export const getFilePath = (userId, fileId) => {
    if (!USER_ID.test(userId) || !FILE_ID.test(fileId)) return null
    return path.join(STORAGE_DIR, userId, fileId)
}

// Returns the { fileId, filename, type } that is saved on the chat message
export const saveFile = async ({ userId, title, type, buffer }) => {
    const fileId = `${randomUUID()}.${type}`
    const filePath = getFilePath(userId, fileId)
    if (!filePath) throw new Error('Invalid user id')

    await mkdir(path.dirname(filePath), { recursive: true })
    await writeFile(filePath, buffer)

    return { fileId, filename: toFilename(title, type), type }
}

// Documents show plain text: drop Markdown marks and emoji (the PDF font has none)
export const plainText = (text) =>
    text.replace(/\*\*|__|`/g, '').replace(/^#+\s*/, '').replace(/\p{Emoji_Presentation}|️/gu, '').trim()
