import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { Role } from "@prisma/client";
import { z } from "zod";
import { clearRateLimit, isRateLimited } from "@/lib/auth/rate-limit";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/auth/password";
import { writeAuditLog } from "@/lib/audit";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

const roleValues = Object.values(Role);

function isRole(value: unknown): value is Role {
  return roleValues.includes(value as Role);
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: {
    strategy: "jwt"
  },
  pages: {
    signIn: "/login"
  },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);

        if (!parsed.success) {
          return null;
        }

        const rateLimitKey = parsed.data.email.toLowerCase();

        if (isRateLimited(rateLimitKey)) {
          await writeAuditLog({
            action: "LOGIN_FAILURE",
            entity: "User",
            metadata: { email: parsed.data.email, reason: "rate_limited" }
          });
          return null;
        }

        const user = await prisma.user.findUnique({
          where: { email: parsed.data.email }
        });

        if (!user || !user.isActive) {
          await writeAuditLog({
            action: "LOGIN_FAILURE",
            entity: "User",
            metadata: { email: parsed.data.email, reason: "missing_or_inactive" }
          });
          return null;
        }

        const isValidPassword = await verifyPassword(
          parsed.data.password,
          user.passwordHash
        );

        if (!isValidPassword) {
          await writeAuditLog({
            actorId: user.id,
            action: "LOGIN_FAILURE",
            entity: "User",
            entityId: user.id,
            metadata: { email: parsed.data.email, reason: "invalid_password" }
          });
          return null;
        }

        clearRateLimit(rateLimitKey);
        await writeAuditLog({
          actorId: user.id,
          action: "LOGIN_SUCCESS",
          entity: "User",
          entityId: user.id,
          metadata: { role: user.role }
        });

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          schoolId: user.schoolId
        };
      }
    })
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.schoolId = user.schoolId;
      }

      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub ?? "";
        session.user.role = isRole(token.role) ? token.role : Role.STUDENT;
        session.user.schoolId =
          typeof token.schoolId === "string" ? token.schoolId : null;
      }

      return session;
    }
  }
});
