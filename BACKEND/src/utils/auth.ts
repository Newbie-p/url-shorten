import jwt, { type JwtPayload, type SignOptions } from "jsonwebtoken";
import type { Request, Response, NextFunction } from "express";
import { env } from "../config/env.js";

interface TokenPayload extends JwtPayload {
  userId: string;
}

// jwt.verify string | JwtPayload deta hai, isliye type guard (as nahi)
function isTokenPayload(d: unknown): d is TokenPayload {
  return (
    typeof d === "object" &&
    d !== null &&
    typeof (d as { userId?: unknown }).userId === "string"
  );
}

function getBearerToken(req: Request): string | null {
  const header = req.headers.authorization ?? "";
  return header.startsWith("Bearer ") ? header.slice(7) : null;
}

export function signToken(payload: { userId: string }, options: SignOptions = {}) {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: "7d", ...options });
}

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const token = getBearerToken(req);
  if (!token) {
    return res.status(401).json({ success: false, message: "Unauthorized" });
  }
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    if (!isTokenPayload(decoded)) {
      return res.status(401).json({ success: false, message: "Invalid token" });
    }
    req.userId = decoded.userId;
    next();
  } catch {
    return res.status(401).json({ success: false, message: "Invalid token" });
  }
}

export function optionalAuthMiddleware(req: Request, res: Response, next: NextFunction) {
  const token = getBearerToken(req);
  if (!token) return next();
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    if (isTokenPayload(decoded)) req.userId = decoded.userId;
  } catch {
    // optional auth: token error ignore
  }
  next();
}