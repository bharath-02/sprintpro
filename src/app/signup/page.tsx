import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";
import { AuthShell } from "@/components/auth/auth-shell";

export const metadata: Metadata = { title: "Create your workspace", description: "Create a SprintPro workspace for your product team." };

export default function SignupPage() {
  return <AuthShell mode="signup"><AuthForm kind="signup" /></AuthShell>;
}
