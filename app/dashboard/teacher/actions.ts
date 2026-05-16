"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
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

export async function saveDraftResult(
  _previousState: SaveDraftState,
  formData: FormData
): Promise<SaveDraftState> {
  const session = await auth();

  if (!session?.user || session.user.role !== "TEACHER") {
    return {
      ok: false,
      message: "Only teachers can save draft results."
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

  const summary = calculateResultSummary(parsed.data.scores);

  await prisma.result.upsert({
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

  revalidatePath("/dashboard/teacher");

  return {
    ok: true,
    message: "Draft result saved successfully."
  };
}
