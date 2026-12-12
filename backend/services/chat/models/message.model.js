import mongoose from "mongoose";

export const AGENTS = ["chat","search","coding","pdf","ppt"]

// A PDF / deck produced by the agent service (the file itself lives there)
const FileSchema = new mongoose.Schema({
    fileId:{ type:String, required:true },
    filename:{ type:String, required:true },
    type:{ type:String, enum:["pdf","pptx"], required:true }
},{ _id:false })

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

    // Assistant messages only: which agent answered, and what it produced
    agent:{
        type:String,
        enum:AGENTS
    },
    files:{
        type:[FileSchema],
        default:undefined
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
