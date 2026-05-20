"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/auth";
import { writeAuditLog } from "@/lib/audit";
import { canManageSchool } from "@/lib/auth/scope";
import { prisma } from "@/lib/prisma";

export type AdminClassState = {
  ok: boolean;
  message: string;
};

export type AdminSchoolState = AdminClassState;
export type TeacherRestrictionState = AdminClassState;

const createClassSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Class name must be at least 2 characters")
    .max(80, "Class name is too long")
});

const createSchoolSchema = z.object({
  name: z.string().trim().min(2, "School name must be at least 2 characters"),
  address: z.string().trim().max(220).optional(),
  email: z.string().trim().email("Enter a valid school email").optional().or(z.literal("")),
  phone: z.string().trim().max(40).optional()
});

const restrictTeacherSchema = z.object({
  teacherId: z.string().cuid("Select a teacher"),
  classId: z.string().cuid("Select a class").or(z.literal("none"))
});

function normalizeClassName(name: string) {
  return name.trim().replace(/\s+/g, " ");
}

function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

async function requireSchoolManager() {
  const session = await auth();

  if (!session?.user || !canManageSchool(session.user.role)) {
    return null;
  }

  return session;
}

export async function createSchool(
  _previousState: AdminSchoolState,
  formData: FormData
): Promise<AdminSchoolState> {
  const session = await requireSchoolManager();

  if (!session) {
    return {
      ok: false,
      message: "Only platform admins or proprietors can onboard schools."
    };
  }

  const parsed = createSchoolSchema.safeParse({
    name: formData.get("name"),
    address: formData.get("address") || undefined,
    email: formData.get("email") || undefined,
    phone: formData.get("phone") || undefined
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Please check the school form."
    };
  }

  const baseSlug = slugify(parsed.data.name);
  let slug = baseSlug;
  let suffix = 1;

  while (await prisma.school.findUnique({ where: { slug }, select: { id: true } })) {
    suffix += 1;
    slug = `${baseSlug}-${suffix}`;
  }

  const school = await prisma.school.create({
    data: {
      name: normalizeClassName(parsed.data.name),
      slug,
      address: parsed.data.address || null,
      email: parsed.data.email || null,
      phone: parsed.data.phone || null
    }
  });

  await writeAuditLog({
    actorId: session.user.id,
    action: "SCHOOL_ONBOARDED",
    entity: "School",
    entityId: school.id,
    metadata: { name: school.name, slug }
  });

  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard/proprietor");

  return {
    ok: true,
    message: `${school.name} has been onboarded.`
  };
}

export async function createSchoolClass(
  _previousState: AdminClassState,
  formData: FormData
): Promise<AdminClassState> {
  const session = await requireSchoolManager();

  if (!session) {
    return {
      ok: false,
      message: "Only platform admins or proprietors can create school classes."
    };
  }

  const parsed = createClassSchema.safeParse({
    name: formData.get("name")
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Please check the class form."
    };
  }

  const name = normalizeClassName(parsed.data.name);

  const existing = await prisma.schoolClass.findFirst({
    where: {
      name,
      schoolId: session.user.role === "PROPRIETOR" ? session.user.schoolId : null
    },
    select: { id: true }
  });

  if (existing) {
    return {
      ok: false,
      message: `${name} already exists.`
    };
  }

  const schoolClass = await prisma.schoolClass.create({
    data: {
      name,
      schoolId: session.user.role === "PROPRIETOR" ? session.user.schoolId : null
    }
  });

  await writeAuditLog({
    actorId: session.user.id,
    action: "CLASS_CREATED",
    entity: "SchoolClass",
    entityId: schoolClass.id,
    metadata: { name }
  });

  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard/teacher");
  revalidatePath("/dashboard/proprietor");

  return {
    ok: true,
    message: `${name} has been created.`
  };
}

export async function restrictTeacherToClass(
  _previousState: TeacherRestrictionState,
  formData: FormData
): Promise<TeacherRestrictionState> {
  const session = await requireSchoolManager();

  if (!session) {
    return {
      ok: false,
      message: "Only platform admins or proprietors can restrict teachers."
    };
  }

  const parsed = restrictTeacherSchema.safeParse({
    teacherId: formData.get("teacherId"),
    classId: formData.get("classId")
  });

  if (!parsed.success) {
    return {
      ok: false,
      message:
        parsed.error.issues[0]?.message ?? "Please check the teacher restriction form."
    };
  }

  const teacher = await prisma.user.findFirst({
    where: {
      id: parsed.data.teacherId,
      role: "TEACHER",
      ...(session.user.role === "PROPRIETOR" && session.user.schoolId
        ? { schoolId: session.user.schoolId }
        : {})
    },
    select: { id: true, name: true }
  });

  if (!teacher) {
    return {
      ok: false,
      message: "Selected teacher was not found."
    };
  }

  const teacherClassId = parsed.data.classId === "none" ? null : parsed.data.classId;

  if (teacherClassId) {
    const schoolClass = await prisma.schoolClass.findFirst({
      where: {
        id: teacherClassId,
        ...(session.user.role === "PROPRIETOR" && session.user.schoolId
          ? { schoolId: session.user.schoolId }
          : {})
      },
      select: { id: true }
    });

    if (!schoolClass) {
      return {
        ok: false,
        message: "Selected class was not found."
      };
    }
  }

  await prisma.user.update({
    where: { id: teacher.id },
    data: { teacherClassId }
  });

  await writeAuditLog({
    actorId: session.user.id,
    action: "USER_ASSIGNED_TO_SCHOOL",
    entity: "User",
    entityId: teacher.id,
    metadata: {
      teacherName: teacher.name,
      teacherClassId,
      restriction: teacherClassId ? "restricted_to_class" : "unrestricted"
    }
  });

  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard/proprietor");
  revalidatePath("/dashboard/teacher");

  return {
    ok: true,
    message: teacherClassId
      ? `${teacher.name} is now restricted to the selected class.`
      : `${teacher.name} can now access all assigned school classes.`
  };
}
