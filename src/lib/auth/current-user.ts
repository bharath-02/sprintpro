import "server-only";

import { readCurrentPrincipal, type AuthenticatedPrincipal } from "@/modules/auth/services/session.service";

export async function getCurrentPrincipal(): Promise<AuthenticatedPrincipal | null> {
  return readCurrentPrincipal();
}

export async function requireCurrentPrincipal(): Promise<AuthenticatedPrincipal> {
  const principal = await getCurrentPrincipal();
  if (!principal) throw new Error("Authentication required.");
  return principal;
}
