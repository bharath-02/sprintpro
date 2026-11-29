import type { Metadata } from "next";

import { AuthShell } from "@/components/auth/auth-shell";
import { ResendVerificationForm } from "@/components/auth/resend-verification-form";

export const metadata: Metadata = { title: "Resend email confirmation", referrer: "no-referrer" };

export default function ResendVerificationPage() {
  return <AuthShell mode="forgot"><ResendVerificationForm /></AuthShell>;
}
