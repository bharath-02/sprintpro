import "server-only";

import { Company } from "@/lib/db/models";
import { requireCurrentPrincipal } from "@/lib/auth/current-user";

export type CompanyContextResult =
  | { status: "ready"; user: { id: string; fullName: string }; company: { id: string; name: string }; role: "OWNER" | "ADMIN" | "MEMBER" }
  | { status: "no-membership" }
  | { status: "multiple-memberships" }
  | { status: "company-missing" };

export async function getCompanyContext(): Promise<CompanyContextResult> {
  const principal = await requireCurrentPrincipal();
  if (principal.memberships.length === 0) return { status: "no-membership" };
  if (principal.memberships.length !== 1) return { status: "multiple-memberships" };

  const membership = principal.memberships[0]!;
  const company = await Company.findByPk(membership.companyId, { attributes: ["id", "name"] });
  if (!company) return { status: "company-missing" };

  return {
    status: "ready",
    user: { id: principal.user.id, fullName: principal.user.fullName },
    company: { id: company.id, name: company.name },
    role: membership.role,
  };
}
