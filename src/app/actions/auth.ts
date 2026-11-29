"use server";

import { redirect } from "next/navigation";

import { getAuthEnv } from "@/lib/config/env";
import { type AuthActionState, type AuthFormKind } from "@/modules/auth/action-state";
import { clearSessionCookie, getSessionTokenFromCookie, revokeSessionToken, setSessionCookie } from "@/modules/auth/services/session.service";
import { loginUser } from "@/modules/auth/services/login.service";
import { registerUser } from "@/modules/auth/services/registration.service";
import { resendVerification } from "@/modules/auth/services/resend-verification.service";
import { verifyEmailAndCreateSession } from "@/modules/auth/services/email-verification.service";
import { getEmailProvider } from "@/modules/auth/providers/email-provider.factory";
import { hashToken } from "@/modules/auth/security/token";
import { consumeRateLimit, loginRateLimitRequests, registrationRateLimitRequests, resendRateLimitRequests, verificationRateLimitRequests } from "@/modules/auth/services/rate-limit.service";
import { getTrustedClientIp } from "@/modules/auth/services/trusted-client-ip";
import { loginSchema, registrationSchema, resendVerificationSchema, verificationTokenSchema } from "@/modules/auth/validation/auth.schema";

function firstIssueByField(error: { issues: Array<{ path: PropertyKey[]; message: string }> }): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const field = issue.path[0];
    if (typeof field === "string" && !fieldErrors[field]) fieldErrors[field] = issue.message;
  }
  return fieldErrors;
}

export async function submitAuthAction(
  kind: AuthFormKind,
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  if (kind === "forgot") return { status: "inactive" };
  const clientIp = await getTrustedClientIp();
  const env = getAuthEnv();

  if (kind === "signup") {
    const input = {
      fullName: formData.get("fullName"),
      companyName: formData.get("company"),
      email: formData.get("email"),
      password: formData.get("password"),
      confirmPassword: formData.get("confirmPassword"),
    };
    const parsed = registrationSchema.safeParse(input);
    const requests = registrationRateLimitRequests(clientIp, env);
    const limit = await consumeRateLimit(requests);
    if (!limit.allowed) return { status: "rate-limited", retryAfterSeconds: limit.retryAfterSeconds };
    if (!parsed.success) return { status: "invalid", fieldErrors: firstIssueByField(parsed.error) };

    await registerUser(parsed.data, getEmailProvider());
    return { status: "email-sent" };
  }

  const emailValue = formData.get("email");
  const emailOnly = resendVerificationSchema.safeParse({ email: emailValue });
  const input = {
    email: emailValue,
    password: formData.get("password"),
    rememberMe: formData.get("rememberMe") === "on",
  };
  const parsed = loginSchema.safeParse(input);
  const requests = emailOnly.success
    ? loginRateLimitRequests(emailOnly.data.email, clientIp, env)
    : [{ scope: "login-ip", identity: clientIp, maximum: env.AUTH_LOGIN_IP_MAX, windowSeconds: env.AUTH_LOGIN_IP_WINDOW_SECONDS }];
  const limit = await consumeRateLimit(requests);
  if (!limit.allowed) return { status: "rate-limited", retryAfterSeconds: limit.retryAfterSeconds };
  if (!parsed.success) return { status: "invalid", fieldErrors: firstIssueByField(parsed.error) };

  const result = await loginUser(parsed.data);
  if (result.status === "invalid") return { status: "invalid" };
  await setSessionCookie(result.grant);
  redirect("/app");
}

export async function resendVerificationAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const clientIp = await getTrustedClientIp();
  const env = getAuthEnv();
  const parsed = resendVerificationSchema.safeParse({ email: formData.get("email") });
  const requests = parsed.success
    ? resendRateLimitRequests(parsed.data.email, clientIp, env)
    : [{ scope: "resend-ip", identity: clientIp, maximum: env.AUTH_RESEND_IP_MAX, windowSeconds: env.AUTH_RESEND_IP_WINDOW_SECONDS }];
  const limit = await consumeRateLimit(requests);
  if (!limit.allowed) return { status: "rate-limited", retryAfterSeconds: limit.retryAfterSeconds };
  if (!parsed.success) return { status: "email-sent" };

  await resendVerification(parsed.data.email, getEmailProvider());
  return { status: "email-sent" };
}

export async function confirmEmailAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const clientIp = await getTrustedClientIp();
  const rawToken = formData.get("token");
  const parsed = verificationTokenSchema.safeParse(rawToken);
  const requests = parsed.success
    ? verificationRateLimitRequests(hashToken(parsed.data), clientIp, getAuthEnv())
    : [{ scope: "verification-ip", identity: clientIp, maximum: getAuthEnv().AUTH_VERIFY_IP_MAX, windowSeconds: getAuthEnv().AUTH_VERIFY_IP_WINDOW_SECONDS }];
  const limit = await consumeRateLimit(requests);
  if (!limit.allowed) return { status: "rate-limited", retryAfterSeconds: limit.retryAfterSeconds };
  if (!parsed.success) return { status: "invalid" };

  const result = await verifyEmailAndCreateSession(parsed.data);
  if (result.status === "invalid") return { status: "invalid" };
  await setSessionCookie(result.grant);
  redirect("/app");
}

export async function logoutAction(): Promise<void> {
  const rawToken = await getSessionTokenFromCookie();
  await revokeSessionToken(rawToken);
  await clearSessionCookie();
  redirect("/login");
}
