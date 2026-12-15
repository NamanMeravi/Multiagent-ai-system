import mongoose from "mongoose";

export const AGENTS = ["chat","search","coding"]

// A web page the search agent used
const SourceSchema = new mongoose.Schema({
    title:{ type:String, required:true },
    url:{ type:String, required:true }
},{ _id:false })

const MessageSchema = new mongoose.Schema({

    conversationId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Conversation",
        required:true
    },
    role:{
        type:String,
        enum:["user","assistant"],
        required:true
    },

    content:{
        type:String,
        required:true
    },

    // Assistant messages only: which agent answered, and the pages it used
    agent:{
        type:String,
        enum:AGENTS
    },
    sources:{
        type:[SourceSchema],
        default:undefined
    }

},{
    timestamps:true
})

// Loading a chat = "messages of this conversation, oldest first"
MessageSchema.index({ conversationId: 1, createdAt: 1 })

export const Message = mongoose.model("Message",MessageSchema)
