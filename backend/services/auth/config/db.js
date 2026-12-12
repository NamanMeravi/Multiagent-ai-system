import mongoose from "mongoose";

export const DBconnect = async()=>{
  try {
    await mongoose.connect(process.env.DB_URL)
    console.log('auth-database connected');
  } catch (error) {
    console.log('auth-database not connected',error);
    // The auth service can't do anything without its database, so stop instead of running broken.
    process.exit(1)
  }
}
