import "server-only";
import { randomBytes } from "node:crypto";

export const newToken = () => randomBytes(24).toString("base64url");
export const isToken = (t: unknown): t is string => typeof t === "string" && /^[A-Za-z0-9_-]{20,64}$/.test(t);
