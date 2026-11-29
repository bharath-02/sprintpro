import type { Metadata } from "next";

import { VerifyEmailForm } from "@/components/auth/verify-email-form";

export const metadata: Metadata = {
  title: "Confirm your email",
  description: "Confirm your email to enter SprintPro.",
  referrer: "no-referrer",
};

export default function VerifyEmailPage() {
  return <main className="auth-page auth-forgot"><section className="auth-panel"><div className="auth-content"><VerifyEmailForm /></div></section></main>;
}
