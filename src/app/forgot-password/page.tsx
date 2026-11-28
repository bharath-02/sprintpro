import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";
import { AuthShell } from "@/components/auth/auth-shell";

export const metadata: Metadata = { title: "Reset your password", description: "Start password recovery for your SprintPro account." };

export default function ForgotPasswordPage() {
  return <AuthShell mode="forgot"><AuthForm kind="forgot" /></AuthShell>;
}
