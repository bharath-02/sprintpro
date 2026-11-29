import "server-only";

import { isIP } from "node:net";
import { headers } from "next/headers";

import { getAuthEnv } from "@/lib/config/env";

export async function getTrustedClientIp(): Promise<string> {
  const env = getAuthEnv();
  if (env.NODE_ENV !== "production") return "127.0.0.1";

  if (process.env.VERCEL !== "1") {
    throw new Error("A trusted client IP source must be configured for production.");
  }

  const forwardedIp = (await headers()).get("x-vercel-forwarded-for")?.trim();
  if (!forwardedIp || forwardedIp.includes(",") || isIP(forwardedIp) === 0) {
    throw new Error("Vercel did not provide a valid single client IP.");
  }
  return forwardedIp;
}
