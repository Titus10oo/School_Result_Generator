"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/auth";
import { writeAuditLog } from "@/lib/audit";
import { prisma } from "@/lib/prisma";

export type AdminClassState = {
  ok: boolean;
  message: string;
};

const createClassSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Class name must be at least 2 characters")
    .max(80, "Class name is too long")
});

function normalizeClassName(name: string) {
  return name.trim().replace(/\s+/g, " ");
}

export async function createSchoolClass(
  _previousState: AdminClassState,
  formData: FormData
): Promise<AdminClassState> {
  const session = await auth();

  if (!session?.user || session.user.role !== "ADMIN") {
    return {
      ok: false,
      message: "Only admins can create school classes."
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

  const existing = await prisma.schoolClass.findUnique({
    where: { name },
    select: { id: true }
  });

  if (existing) {
    return {
      ok: false,
      message: `${name} already exists.`
    };
  }

  const schoolClass = await prisma.schoolClass.create({
    data: { name }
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

  return {
    ok: true,
    message: `${name} has been created.`
  };
}
