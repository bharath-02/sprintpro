"use client";

import { useActionState } from "react";

import { resendVerificationAction } from "@/app/actions/auth";
import { INITIAL_AUTH_ACTION_STATE } from "@/modules/auth/action-state";
import { Icon } from "@/components/ui/icon";

export function ResendVerificationForm() {
  const [state, action, pending] = useActionState(resendVerificationAction, INITIAL_AUTH_ACTION_STATE);

  return <div className="auth-form-block"><div className="auth-form-heading"><span className="auth-kicker"><i /> EMAIL CONFIRMATION</span><h1>Resend confirmation</h1><p>Enter your email and we’ll send another link if the account needs verification.</p></div>
    <form className="auth-form" action={action}>
      <div className="form-field"><label htmlFor="resend-email">Email</label><div className="input-wrap"><Icon className="input-icon" name="mail" /><input id="resend-email" name="email" type="email" autoComplete="email" required maxLength={320} placeholder="you@company.com" /></div></div>
      <button className="button button-primary auth-submit" type="submit" disabled={pending}>{pending ? "Please wait…" : "Send confirmation email"}<Icon name="arrow-right" /></button>
      {(state.status === "email-sent" || state.status === "rate-limited") && <div className="form-notice" role={state.status === "rate-limited" ? "alert" : "status"}><span className="notice-icon"><Icon name="mail" /></span><span><b>{state.status === "rate-limited" ? "Too many requests." : "Request received."}</b><small>{state.status === "rate-limited" ? `Please wait ${state.retryAfterSeconds ?? 1} seconds before trying again.` : "If the account is eligible, another confirmation email will be sent."}</small></span></div>}
    </form>
  </div>;
}
