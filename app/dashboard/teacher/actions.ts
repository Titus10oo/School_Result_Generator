"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/auth";
import { writeAuditLog } from "@/lib/audit";
import {
  canActAsTeacher,
  getTeacherClassRestriction
} from "@/lib/auth/scope";
import { hashPassword } from "@/lib/auth/password";
import { prisma } from "@/lib/prisma";
import {
  calculateResultSummary,
  gradeForPercentage,
  recalculateClassRankings,
  subjectTotal
} from "@/lib/results/calculations";
import { draftResultSchema } from "@/lib/results/validation";

export type SaveDraftState = {
  ok: boolean;
  message: string;
};

export type AddClassSubjectState = SaveDraftState;
export type AddStudentState = SaveDraftState;

const addClassSubjectSchema = z.object({
  classId: z.string().cuid("Select a class"),
  subjectName: z
    .string()
    .trim()
    .min(2, "Subject name must be at least 2 characters")
    .max(80, "Subject name is too long")
});

const addStudentSchema = z.object({
  classId: z.string().cuid("Select a class"),
  firstName: z.string().trim().min(2).max(80),
  lastName: z.string().trim().min(2).max(80),
  admissionNumber: z.string().trim().min(2).max(40)
});

function normalizeSubjectName(subjectName: string) {
  return subjectName
    .trim()
    .replace(/\s+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function studentPortalEmail(admissionNumber: string) {
  return `${admissionNumber.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-")}@student.local`;
}

function initialStudentPassword(admissionNumber: string) {
  return `${admissionNumber.trim().replace(/\s+/g, "")}!2026`;
}

export async function addSubjectToClass(
  _previousState: AddClassSubjectState,
  formData: FormData
): Promise<AddClassSubjectState> {
  const session = await auth();

  if (!session?.user || !canActAsTeacher(session.user.role)) {
    return {
      ok: false,
      message: "Only teachers or platform admins can add subjects to classes."
    };
  }

  const parsed = addClassSubjectSchema.safeParse({
    classId: formData.get("classId"),
    subjectName: formData.get("subjectName")
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Please check the subject form."
    };
  }

  const classExists = await prisma.schoolClass.findUnique({
    where: { id: parsed.data.classId },
    select: { id: true, name: true }
  });

  if (!classExists) {
    return {
      ok: false,
      message: "Selected class was not found."
    };
  }

  const restrictedClassId = await getTeacherClassRestriction(
    session.user.id,
    session.user.role
  );

  if (restrictedClassId && restrictedClassId !== parsed.data.classId) {
    return {
      ok: false,
      message: "You are restricted to your assigned class."
    };
  }

  const subjectName = normalizeSubjectName(parsed.data.subjectName);

  const subject = await prisma.subject.upsert({
    where: { name: subjectName },
    update: {},
    create: { name: subjectName }
  });

  await prisma.classSubject.upsert({
    where: {
      classId_subjectId: {
        classId: parsed.data.classId,
        subjectId: subject.id
      }
    },
    update: {},
    create: {
      classId: parsed.data.classId,
      subjectId: subject.id,
      createdById: session.user.id
    }
  });

  await writeAuditLog({
    actorId: session.user.id,
    action: "SUBJECT_ADDED_TO_CLASS",
    entity: "ClassSubject",
    metadata: {
      classId: parsed.data.classId,
      className: classExists.name,
      subjectId: subject.id,
      subjectName
    }
  });

  revalidatePath("/dashboard/teacher");

  return {
    ok: true,
    message: `${subjectName} is now available for ${classExists.name}.`
  };
}

export async function addStudentToClass(
  _previousState: AddStudentState,
  formData: FormData
): Promise<AddStudentState> {
  const session = await auth();

  if (!session?.user || !canActAsTeacher(session.user.role)) {
    return {
      ok: false,
      message: "Only teachers or platform admins can add students from this page."
    };
  }

  const parsed = addStudentSchema.safeParse({
    classId: formData.get("classId"),
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    admissionNumber: formData.get("admissionNumber")
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Please check the student form."
    };
  }

  const schoolClass = await prisma.schoolClass.findUnique({
    where: { id: parsed.data.classId },
    select: { id: true, name: true, schoolId: true }
  });

  if (!schoolClass) {
    return {
      ok: false,
      message: "Selected class was not found."
    };
  }

  const restrictedClassId = await getTeacherClassRestriction(
    session.user.id,
    session.user.role
  );

  if (restrictedClassId && restrictedClassId !== parsed.data.classId) {
    return {
      ok: false,
      message: "You are restricted to your assigned class."
    };
  }

  const existing = await prisma.student.findUnique({
    where: { admissionNumber: parsed.data.admissionNumber },
    select: { id: true }
  });

  if (existing) {
    return {
      ok: false,
      message: "A student with this admission number already exists."
    };
  }

  const admissionNumber = parsed.data.admissionNumber.trim();
  const portalEmail = studentPortalEmail(admissionNumber);
  const initialPassword = initialStudentPassword(admissionNumber);

  const student = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        name: `${parsed.data.firstName.trim()} ${parsed.data.lastName.trim()}`,
        email: portalEmail,
        passwordHash: await hashPassword(initialPassword),
        role: "STUDENT",
        schoolId: schoolClass.schoolId
      }
    });

    return tx.student.create({
      data: {
        firstName: parsed.data.firstName.trim(),
        lastName: parsed.data.lastName.trim(),
        admissionNumber,
        classId: parsed.data.classId,
        userId: user.id,
        portalEmail,
        initialPassword
      }
    });
  });

  await writeAuditLog({
    actorId: session.user.id,
    action: "STUDENT_ADDED_TO_CLASS",
    entity: "Student",
    entityId: student.id,
    metadata: {
      classId: schoolClass.id,
      className: schoolClass.name,
      admissionNumber: student.admissionNumber,
      portalEmail
    }
  });

  revalidatePath("/dashboard/teacher");
  revalidatePath("/dashboard/admin");

  return {
    ok: true,
    message: `${student.firstName} ${student.lastName} has been added to ${schoolClass.name}.`
  };
}

export async function saveDraftResult(
  _previousState: SaveDraftState,
  formData: FormData
): Promise<SaveDraftState> {
  const session = await auth();

  if (!session?.user || !canActAsTeacher(session.user.role)) {
    return {
      ok: false,
      message: "Only teachers or platform admins can save draft results."
    };
  }

  const subjectIds = formData.getAll("subjectId").map(String);
  const firstTestScores = formData.getAll("firstTest").map(String);
  const secondTestScores = formData.getAll("secondTest").map(String);
  const examScores = formData.getAll("examScore").map(String);

  const parsed = draftResultSchema.safeParse({
    studentId: formData.get("studentId"),
    academicYearId: formData.get("academicYearId"),
    termId: formData.get("termId"),
    teacherRemark: formData.get("teacherRemark")?.toString(),
    generalComment: formData.get("generalComment")?.toString(),
    attendancePresent: formData.get("attendancePresent") || undefined,
    attendanceTotal: formData.get("attendanceTotal") || undefined,
    conduct: formData.get("conduct") || undefined,
    nonAcademic: {
      punctuality: formData.get("punctuality") || undefined,
      neatness: formData.get("neatness") || undefined,
      participation: formData.get("participation") || undefined
    },
    scores: subjectIds.map((subjectId, index) => ({
      subjectId,
      firstTest: firstTestScores[index],
      secondTest: secondTestScores[index],
      examScore: examScores[index]
    }))
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Please check the result form."
    };
  }

  const student = await prisma.student.findUnique({
    where: { id: parsed.data.studentId },
    select: { classId: true }
  });

  if (!student) {
    return {
      ok: false,
      message: "Selected student was not found."
    };
  }

  const restrictedClassId = await getTeacherClassRestriction(
    session.user.id,
    session.user.role
  );

  if (restrictedClassId && restrictedClassId !== student.classId) {
    return {
      ok: false,
      message: "You are restricted to your assigned class."
    };
  }

  const classSubjectCount = await prisma.classSubject.count({
    where: {
      classId: student.classId,
      subjectId: {
        in: parsed.data.scores.map((score) => score.subjectId)
      }
    }
  });

  if (classSubjectCount !== parsed.data.scores.length) {
    return {
      ok: false,
      message: "One or more selected subjects do not belong to this student's class."
    };
  }

  const summary = calculateResultSummary(parsed.data.scores);

  const savedResult = await prisma.result.upsert({
    where: {
      studentId_academicYearId_termId: {
        studentId: parsed.data.studentId,
        academicYearId: parsed.data.academicYearId,
        termId: parsed.data.termId
      }
    },
    update: {
      status: "DRAFT",
      teacherRemark: parsed.data.teacherRemark,
      generalComment: parsed.data.generalComment,
      attendancePresent: parsed.data.attendancePresent,
      attendanceTotal: parsed.data.attendanceTotal,
      conduct: parsed.data.conduct,
      nonAcademic: parsed.data.nonAcademic,
      overallTotal: summary.overallTotal,
      average: summary.average,
      finalGrade: summary.finalGrade,
      classId: student.classId,
      createdById: session.user.id,
      scores: {
        deleteMany: {},
        create: parsed.data.scores.map((score) => ({
          subjectId: score.subjectId,
          firstTest: score.firstTest,
          secondTest: score.secondTest,
          examScore: score.examScore,
          total: subjectTotal(score),
          grade: gradeForPercentage(subjectTotal(score))
        }))
      }
    },
    create: {
      status: "DRAFT",
      studentId: parsed.data.studentId,
      classId: student.classId,
      academicYearId: parsed.data.academicYearId,
      termId: parsed.data.termId,
      teacherRemark: parsed.data.teacherRemark,
      generalComment: parsed.data.generalComment,
      attendancePresent: parsed.data.attendancePresent,
      attendanceTotal: parsed.data.attendanceTotal,
      conduct: parsed.data.conduct,
      nonAcademic: parsed.data.nonAcademic,
      overallTotal: summary.overallTotal,
      average: summary.average,
      finalGrade: summary.finalGrade,
      createdById: session.user.id,
      scores: {
        create: parsed.data.scores.map((score) => ({
          subjectId: score.subjectId,
          firstTest: score.firstTest,
          secondTest: score.secondTest,
          examScore: score.examScore,
          total: subjectTotal(score),
          grade: gradeForPercentage(subjectTotal(score))
        }))
      }
    }
  });

  await recalculateClassRankings(
    prisma,
    student.classId,
    parsed.data.academicYearId,
    parsed.data.termId
  );

  await writeAuditLog({
    actorId: session.user.id,
    action: "RESULT_DRAFT_SAVED",
    entity: "Result",
    entityId: savedResult.id,
    metadata: {
      studentId: parsed.data.studentId,
      academicYearId: parsed.data.academicYearId,
      termId: parsed.data.termId
    }
  });

  revalidatePath("/dashboard/teacher");

  return {
    ok: true,
    message: "Draft result saved successfully."
  };
}
