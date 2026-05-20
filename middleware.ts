import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import type { Role } from "@prisma/client";
import { canAccessPath } from "@/lib/auth/rbac";

const roles: Role[] = [
  "TEACHER",
  "ADMIN",
  "PROPRIETOR",
  "DIRECTOR",
  "STUDENT",
  "PARENT"
];

function toRole(value: unknown): Role | undefined {
  return roles.includes(value as Role) ? (value as Role) : undefined;
}

export default async function middleware(request: NextRequest) {
  const { nextUrl } = request;
  const token = await getToken({
    req: request,
    secret: process.env.AUTH_SECRET
  });
  const role = toRole(token?.role);
  const isLoggedIn = Boolean(token);

  if (!isLoggedIn && nextUrl.pathname.startsWith("/dashboard")) {
    const loginUrl = new URL("/login", nextUrl);
    loginUrl.searchParams.set("callbackUrl", nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (
    isLoggedIn &&
    !canAccessPath(nextUrl.pathname, role)
  ) {
    return NextResponse.redirect(new URL("/dashboard", nextUrl));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"]
};
