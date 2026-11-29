"use client";

import Link from "next/link";
import { useActionState, useState, type FormEvent } from "react";
import { Icon } from "@/components/ui/icon";
import { resendVerificationAction, submitAuthAction } from "@/app/actions/auth";
import { INITIAL_AUTH_ACTION_STATE } from "@/modules/auth/action-state";

type FormKind = "login" | "signup" | "forgot";
type Values = { fullName: string; email: string; password: string; confirmPassword: string; company: string; remember: boolean };
type FieldName = keyof Values;
type Errors = Partial<Record<FieldName, string>>;

const emptyValues: Values = { fullName: "", email: "", password: "", confirmPassword: "", company: "", remember: false };

function validate(kind: FormKind, values: Values): Errors {
  const errors: Errors = {};
  if (kind === "signup" && !values.fullName.trim()) errors.fullName = "Enter your full name.";
  if (!values.email.trim()) errors.email = "Enter your email address.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) errors.email = "Enter a valid email address.";
  if (kind !== "forgot" && !values.password) errors.password = "Enter your password.";
  if (kind === "signup" && values.password.length > 0 && values.password.length < 8) errors.password = "Use at least 8 characters.";
  if (kind === "signup" && !values.confirmPassword) errors.confirmPassword = "Confirm your password.";
  else if (kind === "signup" && values.confirmPassword !== values.password) errors.confirmPassword = "Passwords do not match.";
  if (kind === "signup" && !values.company.trim()) errors.company = "Enter your company name.";
  return errors;
}

const fieldLabels: Record<FieldName, string> = { fullName: "Full name", email: "Work email", password: "Password", confirmPassword: "Confirm password", company: "Company name", remember: "Remember me" };

export function AuthForm({ kind }: { kind: FormKind }) {
  const [actionState, formAction, pending] = useActionState(submitAuthAction.bind(null, kind), INITIAL_AUTH_ACTION_STATE);
  const [resendState, resendAction, resendPending] = useActionState(resendVerificationAction, INITIAL_AUTH_ACTION_STATE);
  const [values, setValues] = useState<Values>(emptyValues);
  const [errors, setErrors] = useState<Errors>({});
  const [showPassword, setShowPassword] = useState(false);

  function update(name: FieldName, value: string | boolean) {
    setValues((current) => ({ ...current, [name]: value }));
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const nextErrors = validate(kind, values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) event.preventDefault();
  }

  const title = kind === "login" ? "Welcome back" : kind === "signup" ? "Start with a better rhythm" : "Reset your password";
  const description = kind === "login" ? "Sign in to your SprintPro workspace." : kind === "signup" ? "Create a workspace for your team to do its best work." : "Enter the email associated with your account.";

  function field(name: FieldName, options: { type?: string; placeholder: string; icon: "user" | "mail" | "lock" | "building"; autoComplete: string; passwordToggle?: boolean }) {
    const id = `auth-${name}`;
    const errorId = `${id}-error`;
    const type = options.passwordToggle ? showPassword ? "text" : "password" : options.type ?? "text";
    const serverField = name === "company" ? "companyName" : name;
    const error = errors[name] ?? actionState.fieldErrors?.[serverField];
    return <div className="form-field" key={name}><label htmlFor={id}>{fieldLabels[name]}</label><div className={`input-wrap${error ? " input-invalid" : ""}`}><Icon className="input-icon" name={options.icon} /><input id={id} name={name} type={type} autoComplete={options.autoComplete} value={String(values[name])} onChange={(event) => update(name, event.target.value)} placeholder={options.placeholder} aria-invalid={Boolean(error)} aria-describedby={error ? errorId : undefined} />{options.passwordToggle && <button className="password-toggle" type="button" onClick={() => setShowPassword((current) => !current)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword}><Icon name={showPassword ? "eye-off" : "eye"} /></button>}</div>{error && <p className="field-error" id={errorId}><span aria-hidden="true">!</span>{error}</p>}</div>;
  }

  function actionMessage() {
    if (actionState.status === "email-sent") return "If those details were accepted, a confirmation email has been sent. You can request another if needed.";
    if (actionState.status === "invalid" && kind === "login") return "Unable to sign in with those details. Check your email and password, or request a verification email.";
    if (actionState.status === "invalid") return "Please correct the highlighted fields and try again.";
    if (actionState.status === "rate-limited") return `Please wait ${actionState.retryAfterSeconds ?? 1} seconds before trying again.`;
    if (actionState.status === "inactive") return "Password recovery is not connected yet. No email was sent.";
    return null;
  }

  const remoteMessage = actionMessage();

  return <div className="auth-form-block"><div className="auth-form-heading"><span className="auth-kicker"><i /> {kind === "login" ? "YOUR WORKSPACE AWAITS" : kind === "signup" ? "START BUILDING TOGETHER" : "ACCOUNT RECOVERY"}</span><h1>{title}</h1><p>{description}</p></div>
    <form className="auth-form" action={formAction} onSubmit={handleSubmit} noValidate>
      {(Object.keys(errors).length > 0 || actionState.status === "invalid" && kind !== "login") && <p className="form-error-summary" role="alert">Please correct the highlighted fields and try again.</p>}
      {kind === "signup" && <>{field("fullName", { placeholder: "e.g. Jordan Rivera", icon: "user", autoComplete: "name" })}{field("company", { placeholder: "e.g. Studio North", icon: "building", autoComplete: "organization" })}</>}
      {field("email", { type: "email", placeholder: "you@company.com", icon: "mail", autoComplete: "email" })}
      {kind !== "forgot" && <>{field("password", { placeholder: kind === "signup" ? "At least 8 characters" : "Enter your password", icon: "lock", autoComplete: kind === "signup" ? "new-password" : "current-password", passwordToggle: true })}{kind === "signup" && field("confirmPassword", { placeholder: "Re-enter your password", icon: "lock", autoComplete: "new-password", passwordToggle: true })}</>}
      {kind === "login" && <div className="form-options"><label className="remember-option"><input name="rememberMe" type="checkbox" checked={values.remember} onChange={(event) => update("remember", event.target.checked)} /><span className="custom-check"><Icon name="check" /></span>Remember me</label><Link href="/forgot-password">Forgot password?</Link></div>}
      <button className="button button-primary auth-submit" type="submit" disabled={pending}>{pending ? "Please wait…" : kind === "login" ? "Sign in to SprintPro" : kind === "signup" ? "Create your workspace" : "Continue"}<Icon name="arrow-right" /></button>
      {remoteMessage && <div className={`form-notice${kind === "forgot" ? " notice-info" : ""}`} role={actionState.status === "invalid" || actionState.status === "rate-limited" ? "alert" : "status"}><span className="notice-icon"><Icon name={kind === "forgot" ? "mail" : "check"} /></span><span><b>{actionState.status === "email-sent" ? "Check your inbox." : actionState.status === "rate-limited" ? "Too many attempts." : actionState.status === "invalid" ? "Unable to continue." : "Password recovery is inactive."}</b><small>{remoteMessage}</small></span></div>}
    </form>
    {kind === "signup" && actionState.status === "email-sent" && <form className="auth-form" action={resendAction}><input type="hidden" name="email" value={values.email} /><button className="button button-primary auth-submit" type="submit" disabled={resendPending}>{resendPending ? "Please wait…" : "Resend confirmation email"}<Icon name="mail" /></button>{resendState.status === "email-sent" && <p className="form-notice" role="status"><span className="notice-icon"><Icon name="mail" /></span><span><b>Request received.</b><small>If the account is eligible, another confirmation email will be sent.</small></span></p>}</form>}
    {kind === "login" && <p className="auth-switch">New to SprintPro? <Link href="/signup">Create an account <Icon name="arrow-up-right" /></Link></p>}
    {kind === "signup" && <p className="auth-terms">Create a workspace for your product team and confirm your email to get started.</p>}
    {kind === "forgot" && <p className="auth-switch">Remembered your password? <Link href="/login">Back to sign in <Icon name="arrow-up-right" /></Link></p>}
    {kind !== "login" && kind !== "forgot" && <p className="auth-switch">Already have an account? <Link href="/login">Sign in <Icon name="arrow-up-right" /></Link></p>}
  </div>;
}
