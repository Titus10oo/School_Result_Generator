import type { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export function canManageSchool(role?: Role) {
  return role === "ADMIN" || role === "PROPRIETOR";
}

export function canActAsTeacher(role?: Role) {
  return role === "ADMIN" || role === "TEACHER";
}

export async function getTeacherClassRestriction(userId: string, role: Role) {
  if (role !== "TEACHER") {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { teacherClassId: true }
  });

  return user?.teacherClassId ?? null;
}

export function classRestrictionWhere(classId: string | null) {
  return classId ? { classId } : {};
}
