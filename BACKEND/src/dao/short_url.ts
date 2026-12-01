import { Types } from "mongoose";
import urlSchema from "../models/short_url.model.js";
import { ConflictError } from "../utils/errorHandler.js";
import redis from "../config/redis.js";

// Redis mein JSON ke through jaata hai, isliye expiresAt yahan string hota hai
interface CachedUrl {
  full_url: string;
  expiresAt: string | null;
}

// 3 alag shapes return hoti hain, isliye discriminated union
export type UrlLookup =
  | { expired: true }
  | { expired?: false; full_url: string; expiresAt: Date | string | null };

export const saveShortUrl = async (
  shortUrl: string,
  longUrl: string,
  userId: string | undefined,
  customAlias = false,
  expiresAt: Date | string | null = null
): Promise<void> => {
  try {
    const newUrl = new urlSchema({
      full_url: longUrl,
      short_url: shortUrl,
      customAlias,
      expiresAt: expiresAt ? new Date(expiresAt) : null,
    });
    if (userId) {
      newUrl.user = new Types.ObjectId(userId);
    }
    await newUrl.save();
  } catch (err) {
    if (typeof err === "object" && err !== null && "code" in err && err.code === 11000) {
      throw new ConflictError("Short URL already exists");
    }
    throw err;
  }
};

export const getShortUrl = async (shortUrl: string): Promise<UrlLookup | null> => {
  // Redis cache pehle
  const cached = await redis.get(`url:${shortUrl}`);
  if (cached) {
    const data = JSON.parse(cached) as CachedUrl;

    // click count DB mein (non-blocking)
    urlSchema.findOneAndUpdate({ short_url: shortUrl }, { $inc: { clicks: 1 } }).exec();

    return data;
  }

  // cache miss: Mongo
  const url = await urlSchema.findOne({ short_url: shortUrl });
  if (!url) return null;

  // expired check
  if (url.expiresAt && new Date() > url.expiresAt) {
    return { expired: true };
  }

  await urlSchema.findOneAndUpdate({ short_url: shortUrl }, { $inc: { clicks: 1 } });

  // 24 ghante ke liye cache
  await redis.set(
    `url:${shortUrl}`,
    JSON.stringify({ full_url: url.full_url, expiresAt: url.expiresAt }),
    "EX",
    86400
  );

  return url;
};

export const checkAliasExists = async (alias: string): Promise<boolean> => {
  const existing = await urlSchema.findOne({ short_url: alias });
  return !!existing;
};

export const getUserUrls = async (userId: string) => {
  return await urlSchema.find({ user: userId }).sort({ createdAt: -1 });
};

export const deleteUserUrl = async (shortUrlId: string, userId: string) => {
  const result = await urlSchema.findOneAndDelete({ _id: shortUrlId, user: userId });

  if (result) {
    await redis.del(`url:${result.short_url}`);
  }
  return result;
};