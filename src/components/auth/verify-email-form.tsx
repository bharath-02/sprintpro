"use client";

import { useActionState, useEffect, useSyncExternalStore } from "react";

import { confirmEmailAction } from "@/app/actions/auth";
import { INITIAL_AUTH_ACTION_STATE } from "@/modules/auth/action-state";
import { Icon } from "@/components/ui/icon";

export function VerifyEmailForm() {
  const token = useSyncExternalStore(
    (notify) => {
      window.addEventListener("hashchange", notify);
      return () => window.removeEventListener("hashchange", notify);
    },
    () => new URLSearchParams(window.location.hash.slice(1)).get("token") ?? "",
    () => "",
  );
  const [state, action, pending] = useActionState(confirmEmailAction, INITIAL_AUTH_ACTION_STATE);

  useEffect(() => {
    if (token) window.history.replaceState(window.history.state, "", `${window.location.pathname}${window.location.search}`);
  }, [token]);

  return <div className="auth-form-block"><div className="auth-form-heading"><span className="auth-kicker"><i /> EMAIL CONFIRMATION</span><h1>Confirm your email</h1><p>Confirm that this email address belongs to you. This link expires after 30 minutes.</p></div>
    <form className="auth-form" action={action}>
      <input type="hidden" name="token" value={token} />
      <button className="button button-primary auth-submit" type="submit" disabled={pending || !token}>{pending ? "Please wait…" : "Confirm email and continue"}<Icon name="arrow-right" /></button>
      {!token && <div className="form-notice notice-info" role="status"><span className="notice-icon"><Icon name="mail" /></span><span><b>Open the latest confirmation link.</b><small>The link may have expired. You can request another email from the resend page.</small></span></div>}
      {state.status === "invalid" && <p className="form-error-summary" role="alert">This confirmation link is invalid, expired, or already used.</p>}
      {state.status === "rate-limited" && <p className="form-error-summary" role="alert">Too many attempts. Please wait {state.retryAfterSeconds ?? 1} seconds and try again.</p>}
    </form>
  </div>;
}
