import "dotenv/config";

function required(name: string): string{
    const raw = process.env[name];
    if(!raw) throw new Error(`missing env variable: ${name}`);

    return raw.trim().replace(/^["']|["']$/g, "");
}

const redisUrl = required("REDIS_URL");
if(!/^rediss?:\/\//.test(redisUrl)){
    throw new Error("REDIS_URL must start with redis:// or rediss://");
}

export const env = {
    PORT: Number(process.env.PORT ?? 3000),
    MONGO_URI: required("MONGO_URI"),
    REDIS_URL: redisUrl,
    JWT_SECRET: required("JWT_SECRET"),
    FRONTEND_URL: required("FRONTEND_URL"),
    ALLOWED_ORIGINS: process.env.ALLOWED_ORIGINS ? 
                    process.env.ALLOWED_ORIGINS.split(",").map((s)=>s.trim())
                    : "*",
} as const;