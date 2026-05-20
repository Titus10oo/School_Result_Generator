import type { Role } from "@prisma/client";
import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: Role;
      schoolId?: string | null;
    } & DefaultSession["user"];
  }

  interface User {
    role: Role;
    schoolId?: string | null;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role: Role;
    schoolId?: string | null;
  }
}
