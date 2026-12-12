import mongoose from "mongoose";

const ConversationSchema = new mongoose.Schema({
  title:{
    type:String,
    default:"New Chat",
    trim:true
  },

  // The user lives in the auth service's database, so this is a plain id (no ref)
  userId:{
    type:String,
    required:true,
    index:true
  }
},{
    timestamps:true
})


export const Conversation = mongoose.model("Conversation",ConversationSchema)
