import {Redis} from "ioredis";
import { env } from "./env.js";

const redis = new Redis(env.REDIS_URL, {
    maxRetriesPerRequest: null,
    enableReadyCheck: true,
    retryStrategy(times){
        return Math.min(times*100, 2000);
    },
    reconnectOnError(err){
      return err.message.includes("READONLY");
    }
});

redis.on("connect", ()=>console.log("redis connected"));
redis.on("error", (err)=> console.error("redis error:", err));

export default redis;