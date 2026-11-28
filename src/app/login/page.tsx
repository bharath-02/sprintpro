import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";
import { AuthShell } from "@/components/auth/auth-shell";

export const metadata: Metadata = { title: "Sign in", description: "Sign in to your SprintPro workspace." };

export default function LoginPage() {
  return <AuthShell mode="login"><AuthForm kind="login" /></AuthShell>;
}
