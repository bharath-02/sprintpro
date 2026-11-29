export type AuthFormKind = "login" | "signup" | "forgot";
export type AuthActionState = {
  status: "idle" | "invalid" | "rate-limited" | "email-sent" | "signed-in" | "inactive" | "verified";
  retryAfterSeconds?: number;
  fieldErrors?: Record<string, string>;
};

export const INITIAL_AUTH_ACTION_STATE: AuthActionState = { status: "idle" };
