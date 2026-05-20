import type { Role } from "@prisma/client";

export const protectedRoutes: Record<string, Role[]> = {
  "/dashboard/teacher": ["TEACHER", "ADMIN"],
  "/dashboard/admin": ["ADMIN"],
  "/dashboard/proprietor": ["PROPRIETOR"],
  "/dashboard/director": ["PROPRIETOR", "ADMIN"],
  "/dashboard/parent": ["STUDENT"],
  "/dashboard/student": ["STUDENT"],
  "/dashboard/review": ["ADMIN", "PROPRIETOR"],
  "/dashboard": ["TEACHER", "ADMIN", "PROPRIETOR", "STUDENT"]
};

export function canAccessPath(pathname: string, role?: Role) {
  if (!role) {
    return false;
  }

  const matchingRoute = Object.entries(protectedRoutes).find(([route]) =>
    pathname.startsWith(route)
  );

  if (!matchingRoute) {
    return true;
  }

  return matchingRoute[1].includes(role);
}
