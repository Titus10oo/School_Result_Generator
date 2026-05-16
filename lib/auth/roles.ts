import type { Role } from "@prisma/client";

export const reviewerRoles: Role[] = ["ADMIN", "PROPRIETOR", "DIRECTOR"];

export function isReviewerRole(role?: Role) {
  return Boolean(role && reviewerRoles.includes(role));
}
