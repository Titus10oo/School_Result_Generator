import type { Role } from "@prisma/client";

export const reviewerRoles: Role[] = ["ADMIN", "PROPRIETOR"];

export const schoolOperatorRoles: Role[] = ["ADMIN", "PROPRIETOR", "TEACHER"];

export function isReviewerRole(role?: Role) {
  return Boolean(role && reviewerRoles.includes(role));
}

export function isSchoolOperatorRole(role?: Role) {
  return Boolean(role && schoolOperatorRoles.includes(role));
}
