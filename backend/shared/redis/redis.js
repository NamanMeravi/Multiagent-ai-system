import Redis from 'ioredis'

// One shared Redis client for any service that imports this file.
// lazyConnect: the connection is opened by connectRedis() at startup, *after* the
// service has loaded its .env, so REDIS_URI is available.
const redis = new Redis(process.env.REDIS_URI || 'redis://localhost:6479', {
    lazyConnect: true
})

redis.on("connect",()=>{
    console.log("redis connected");
})

// Without an error listener ioredis prints "Unhandled error event" on every retry
redis.on("error",(err)=>{
    console.log("redis error:", err.code || err.message);
})

export const connectRedis = async()=>{
    try {
        await redis.connect()
    } catch (error) {
        console.log("redis not connected", error.message);
        // Sessions live in Redis, so the service can't work without it
        process.exit(1)
    }
}

export default redis
