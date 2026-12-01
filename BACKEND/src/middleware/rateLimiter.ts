import type { Request, Response, NextFunction } from "express";
import redis from "../config/redis.js";

const WINDOW_SECONDS = 60;
const MAX_REQUESTS = 10;

const RATE_LIMIT_SCRIPT = `
local count = redis.call('INCR', KEYS[1])
local ttl = redis.call('TTL', KEYS[1])
if count == 1 or ttl < 0 then 
    redis.call('EXPIRE', KEYS[1], ARGV[1])
    ttl = tonumber(ARGV[1])
end
return { count, ttl }
`

const rateLimiter = async(req: Request, res: Response, next: NextFunction) =>{
    try{
        const userId = req.userId;
        const key = `rate_limit:${userId}`;

        const [requests, ttl] = (await redis.eval(
            RATE_LIMIT_SCRIPT,
            1,                   //keys ki ginti
            key,                    //keys[1]
            WINDOW_SECONDS          //Argv[1]
        )) as [number, number];
        res.setHeader("X-RateLimit-Limit", MAX_REQUESTS);
        res.setHeader("X-RateLimit-Remaining", Math.max(0, MAX_REQUESTS - requests));
        res.setHeader("X-RateLimit-Reset", ttl);

        if(requests > MAX_REQUESTS){
            return res.status(429).json({
                success: false,
                message: `Too many requests. Try again in ${ttl} seconds.`
            });
        }
        next();
    }catch(error){
        console.error("Rate limiter error:", error);
        next();
    }
};

export default rateLimiter;