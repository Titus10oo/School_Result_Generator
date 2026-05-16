import type { Role } from "@prisma/client";

export const protectedRoutes: Record<string, Role[]> = {
  "/dashboard/teacher": ["TEACHER"],
  "/dashboard/admin": ["ADMIN"],
  "/dashboard/proprietor": ["PROPRIETOR"],
  "/dashboard/director": ["DIRECTOR"],
  "/dashboard/parent": ["PARENT"],
  "/dashboard/review": ["ADMIN", "PROPRIETOR", "DIRECTOR"],
  "/dashboard": ["TEACHER", "ADMIN", "PROPRIETOR", "DIRECTOR", "PARENT"]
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
