import mongoose from "mongoose";

export const DBconnect = async()=>{
  try {
    await mongoose.connect(process.env.DB_URL)
    console.log('chat-database connected');
  } catch (error) {
    console.log('chat-database not connected',error);
    // The chat service can't do anything without its database, so stop instead of running broken.
    process.exit(1)
  }
}
