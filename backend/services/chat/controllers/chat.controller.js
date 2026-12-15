import mongoose from "mongoose";
import { Conversation } from "../models/conversation.model.js";
import { Message } from "../models/message.model.js";

export const createConversation = async(req,res)=>{
    try {
        const { title } = req.body ?? {}

        if (title != null && typeof title !== "string") {
            return res.status(400).json({
                message:"title must be text"
            })
        }

        const conversation = await Conversation.create({
            userId: req.userId,
            // Optional; the model defaults to "New Chat"
            ...(title?.trim() && { title: title.trim() })
        })

        return res.status(201).json({
            message:"Conversation created",
            conversation
        })
    } catch (error) {
        console.log(error, "error in createConversation controller");
        return res.status(500).json({
            message:"Unable to create conversation"
        })
    }
}

// The logged-in user's conversations, most recently updated first
export const getConversations = async(req,res)=>{
    try {
        const conversations = await Conversation.find({ userId: req.userId })
            .sort({ updatedAt: -1 })

        return res.status(200).json({
            message:"Conversations fetched successfully",
            conversations
        })
    } catch (error) {
        console.log(error, "error in getConversations controller");
        return res.status(500).json({
            message:"Unable to fetch conversations"
        })
    }
}

const MESSAGE_ROLES = ["user","assistant"]

// Returns the conversation only if it exists AND belongs to this user, otherwise null.
// "Not yours" and "doesn't exist" both give 404, so ids of other users' chats aren't revealed.
const findOwnedConversation = async(conversationId, userId)=>{
    if (!mongoose.isValidObjectId(conversationId)) return null
    return Conversation.findOne({ _id: conversationId, userId })
}

const DEFAULT_TITLE = "New Chat"
const MAX_TITLE_LENGTH = 60

// "  How do I   deploy\na React app to Vercel?  " -> "How do I deploy a React app to Vercel?"
const titleFromMessage = (content)=>{
    const text = content.replace(/\s+/g, " ").trim()
    return text.length > MAX_TITLE_LENGTH ? `${text.slice(0, MAX_TITLE_LENGTH - 1).trimEnd()}…` : text
}

// POST /conversations/:conversationId/messages
// body: { role, content }  + for assistant messages: { agent?, sources? }
export const saveMessage = async(req,res)=>{
    try {
        const { conversationId } = req.params
        const { role, content, agent, sources } = req.body ?? {}

        if (!MESSAGE_ROLES.includes(role)) {
            return res.status(400).json({
                message:`role must be one of: ${MESSAGE_ROLES.join(", ")}`
            })
        }

        if (typeof content !== "string" || !content.trim()) {
            return res.status(400).json({
                message:"content is required"
            })
        }

        const conversation = await findOwnedConversation(conversationId, req.userId)
        if (!conversation) {
            return res.status(404).json({
                message:"Conversation not found"
            })
        }

        const savedMessage = await Message.create({
            conversationId: conversation._id,
            role,
            content,
            // Agent details only make sense on the assistant's reply
            ...(role === "assistant" && { agent, sources })
        })

        // First user message names the chat (instead of "New Chat")
        if (role === "user" && conversation.title === DEFAULT_TITLE) {
            conversation.title = titleFromMessage(content)
        }

        // Bump the conversation so it moves to the top of the user's chat list
        conversation.updatedAt = new Date()
        await conversation.save()

        return res.status(201).json({
            message:"Message saved successfully",
            data: savedMessage
        })
    } catch (error) {
        // e.g. unknown agent name, or a source without a url
        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: Object.values(error.errors).map((e)=> e.message).join(", ")
            })
        }
        console.log(error, "error in saveMessage controller");
        return res.status(500).json({
            message:"Unable to save message"
        })
    }
}


// GET /conversations/:conversationId/messages
export const getMessages = async(req,res)=>{
    try {
        const { conversationId } = req.params

        const conversation = await findOwnedConversation(conversationId, req.userId)
        if (!conversation) {
            return res.status(404).json({
                message:"Conversation not found"
            })
        }

        // Oldest first, the order a chat is displayed in
        const messages = await Message.find({ conversationId: conversation._id })
            .sort({ createdAt: 1 })

        return res.status(200).json({
            message:"Messages fetched successfully",
            messages
        })
    } catch (error) {
        console.log(error, "error in getMessages controller");
        return res.status(500).json({
            message:"Unable to fetch messages"
        })
    }
}