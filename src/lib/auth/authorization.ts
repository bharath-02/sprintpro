import "server-only";

import { Op } from "sequelize";

import { getSequelize } from "@/lib/db/sequelize";
import { CompanyMembership } from "@/lib/db/models";
import { requireCurrentPrincipal } from "@/lib/auth/current-user";
import type { CompanyRole } from "@/modules/companies/models/company-membership.model";

export async function requireCompanyRole(companyId: string, allowedRoles: readonly CompanyRole[]) {
  getSequelize();
  const principal = await requireCurrentPrincipal();
  const membership = await CompanyMembership.findOne({
    where: { companyId, userId: principal.user.id, role: { [Op.in]: [...allowedRoles] } },
    attributes: ["companyId", "role"],
  });
  if (!membership) throw new Error("Not authorized for this company.");
  return { principal, membership: { companyId: membership.companyId, role: membership.role } };
}
