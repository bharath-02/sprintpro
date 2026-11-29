import "server-only";

import { createHmac } from "node:crypto";

import { getAuthEnv } from "@/lib/config/env";
import { incrementBucketsAndCleanup, type RateLimitBucketUpdate } from "@/modules/auth/repositories/rate-limit.repository";

export type AuthRateLimitConfig = ReturnType<typeof getAuthEnv>;

export function loginRateLimitRequests(email: string, clientIp: string, env: AuthRateLimitConfig): RateLimitRequest[] {
  return [
    { scope: "login-ip", identity: clientIp, maximum: env.AUTH_LOGIN_IP_MAX, windowSeconds: env.AUTH_LOGIN_IP_WINDOW_SECONDS },
    {
      scope: "login-identity-ip",
      identity: `${email}\0${clientIp}`,
      maximum: env.AUTH_LOGIN_IDENTITY_MAX,
      windowSeconds: env.AUTH_LOGIN_IDENTITY_WINDOW_SECONDS,
    },
  ];
}

export function registrationRateLimitRequests(clientIp: string, env: AuthRateLimitConfig): RateLimitRequest[] {
  return [{ scope: "registration-ip", identity: clientIp, maximum: env.AUTH_REGISTER_IP_MAX, windowSeconds: env.AUTH_REGISTER_IP_WINDOW_SECONDS }];
}

export function verificationRateLimitRequests(tokenHash: string, clientIp: string, env: AuthRateLimitConfig): RateLimitRequest[] {
  return [
    { scope: "verification-ip", identity: clientIp, maximum: env.AUTH_VERIFY_IP_MAX, windowSeconds: env.AUTH_VERIFY_IP_WINDOW_SECONDS },
    { scope: "verification-token", identity: tokenHash, maximum: env.AUTH_VERIFY_IP_MAX, windowSeconds: env.AUTH_VERIFY_IP_WINDOW_SECONDS },
  ];
}

export function resendRateLimitRequests(email: string, clientIp: string, env: AuthRateLimitConfig): RateLimitRequest[] {
  return [
    { scope: "resend-ip", identity: clientIp, maximum: env.AUTH_RESEND_IP_MAX, windowSeconds: env.AUTH_RESEND_IP_WINDOW_SECONDS },
    { scope: "resend-recipient", identity: email, maximum: env.AUTH_RESEND_RECIPIENT_MAX, windowSeconds: env.AUTH_RESEND_RECIPIENT_WINDOW_SECONDS },
  ];
}

export type RateLimitRequest = {
  scope: string;
  identity: string;
  maximum: number;
  windowSeconds: number;
};

export type RateLimitDecision =
  | { allowed: true; retryAfterSeconds: 0 }
  | { allowed: false; retryAfterSeconds: number };

export function hashRateLimitIdentity(scope: string, identity: string, secret: string): string {
  return createHmac("sha256", secret).update(`${scope}\0${identity}`, "utf8").digest("hex");
}

export async function consumeRateLimit(requests: RateLimitRequest[]): Promise<RateLimitDecision> {
  if (requests.length === 0) return { allowed: true, retryAfterSeconds: 0 };
  const env = getAuthEnv();

  const unique = new Map<string, RateLimitBucketUpdate & { maximum: number }>();
  for (const request of requests) {
    const bucketHash = hashRateLimitIdentity(request.scope, request.identity, env.AUTH_RATE_LIMIT_SECRET);
    const previous = unique.get(bucketHash);
    if (previous && (previous.windowSeconds !== request.windowSeconds || previous.maximum !== request.maximum)) {
      throw new Error("Conflicting limits were configured for the same rate-limit bucket.");
    }
    unique.set(bucketHash, { bucketHash, windowSeconds: request.windowSeconds, maximum: request.maximum });
  }

  const ordered = [...unique.values()].sort((left, right) => left.bucketHash.localeCompare(right.bucketHash));
  const counters = await incrementBucketsAndCleanup(ordered);
  const exceeded = counters.filter((counter, index) => counter.hits > ordered[index]!.maximum);

  if (exceeded.length === 0) return { allowed: true, retryAfterSeconds: 0 };
  return {
    allowed: false,
    retryAfterSeconds: Math.max(...exceeded.map((counter) => counter.retryAfterSeconds)),
  };
}
