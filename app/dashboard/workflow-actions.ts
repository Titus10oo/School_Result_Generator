"use server";

import { revalidatePath } from "next/cache";
import type { Session } from "next-auth";
import { auth } from "@/auth";
import { writeAuditLog } from "@/lib/audit";
import { isReviewerRole } from "@/lib/auth/roles";
import { canActAsTeacher } from "@/lib/auth/scope";
import { prisma } from "@/lib/prisma";
import {
  calculateResultSummary,
  gradeForPercentage,
  recalculateClassRankings,
  subjectTotal
} from "@/lib/results/calculations";
import { publishedResultEditSchema } from "@/lib/results/validation";
import { createResultSnapshot, versionExpiryDate } from "@/lib/results/snapshot";

export type WorkflowState = {
  ok: boolean;
  message: string;
};

const ok = (message: string): WorkflowState => ({ ok: true, message });
const fail = (message: string): WorkflowState => ({ ok: false, message });

function resultSchoolWhere(session: Session): {
  class?: { schoolId: string };
} {
  return session.user.role === "PROPRIETOR" && session.user.schoolId
    ? { class: { schoolId: session.user.schoolId } }
    : {};
}

export async function submitDraftResult(formData: FormData) {
  const session = await auth();
  const resultId = String(formData.get("resultId") ?? "");

  if (!session?.user || !canActAsTeacher(session.user.role)) {
    return;
  }

  const result = await prisma.result.findUnique({
    where: { id: resultId },
    select: { id: true, status: true, createdById: true }
  });

  if (!result || result.createdById !== session.user.id) {
    return;
  }

  if (result.status !== "DRAFT" && result.status !== "REJECTED") {
    return;
  }

  await prisma.$transaction([
    prisma.result.update({
      where: { id: result.id },
      data: {
        status: "SUBMITTED",
        submittedAt: new Date(),
        rejectionReason: null
      }
    }),
    prisma.resultStatusEvent.create({
      data: {
        resultId: result.id,
        from: result.status,
        to: "SUBMITTED",
        actorId: session.user.id,
        note: "Teacher submitted result for review."
      }
    })
  ]);

  await writeAuditLog({
    actorId: session.user.id,
    action: "RESULT_SUBMITTED",
    entity: "Result",
    entityId: result.id
  });

  revalidatePath("/dashboard/teacher");
  revalidatePath("/dashboard/review");
}

export async function reviewResultAction(formData: FormData) {
  const session = await auth();
  const resultId = String(formData.get("resultId") ?? "");
  const decision = String(formData.get("decision") ?? "");
  const note = String(formData.get("note") ?? "").trim();

  if (!session?.user || !isReviewerRole(session.user.role)) {
    return;
  }

  const result = await prisma.result.findFirst({
    where: { id: resultId, ...resultSchoolWhere(session) },
    select: { id: true, status: true }
  });

  if (!result || result.status !== "SUBMITTED") {
    return;
  }

  if (decision === "reject") {
    await prisma.$transaction([
      prisma.result.update({
        where: { id: result.id },
        data: {
          status: "REJECTED",
          reviewedAt: new Date(),
          reviewedById: session.user.id,
          rejectionReason: note || "Result rejected for correction."
        }
      }),
      prisma.resultStatusEvent.create({
        data: {
          resultId: result.id,
          from: result.status,
          to: "REJECTED",
          actorId: session.user.id,
          note: note || "Rejected for correction."
        }
      })
    ]);

    await writeAuditLog({
      actorId: session.user.id,
      action: "RESULT_REJECTED",
      entity: "Result",
      entityId: result.id,
      metadata: { note: note || "Rejected for correction." }
    });

    revalidatePath("/dashboard/review");
    revalidatePath(`/dashboard/review/${result.id}`);
    return;
  }

  await prisma.$transaction([
    prisma.result.update({
      where: { id: result.id },
      data: {
        status: "REVIEWED",
        reviewedAt: new Date(),
        reviewedById: session.user.id,
        reviewComment: note || null
      }
    }),
    prisma.resultStatusEvent.create({
      data: {
        resultId: result.id,
        from: result.status,
        to: "REVIEWED",
        actorId: session.user.id,
        note: note || "Reviewed and approved."
      }
    })
  ]);

  await writeAuditLog({
    actorId: session.user.id,
    action: "RESULT_REVIEWED",
    entity: "Result",
    entityId: result.id,
    metadata: { note: note || "Reviewed and approved." }
  });

  revalidatePath("/dashboard/review");
  revalidatePath(`/dashboard/review/${result.id}`);
}

export async function publishResultAction(formData: FormData) {
  const session = await auth();
  const resultId = String(formData.get("resultId") ?? "");

  if (!session?.user || !isReviewerRole(session.user.role)) {
    return;
  }

  const result = await prisma.result.findFirst({
    where: { id: resultId, ...resultSchoolWhere(session) },
    select: { id: true, status: true }
  });

  if (!result || result.status !== "REVIEWED") {
    return;
  }

  await prisma.$transaction([
    prisma.result.update({
      where: { id: result.id },
      data: {
        status: "PUBLISHED",
        publishedAt: new Date(),
        publishedById: session.user.id
      }
    }),
    prisma.resultStatusEvent.create({
      data: {
        resultId: result.id,
        from: result.status,
        to: "PUBLISHED",
        actorId: session.user.id,
        note: "Published result."
      }
    })
  ]);

  await writeAuditLog({
    actorId: session.user.id,
    action: "RESULT_PUBLISHED",
    entity: "Result",
    entityId: result.id
  });

  revalidatePath("/dashboard/review");
  revalidatePath(`/dashboard/review/${result.id}`);
}

export async function saveReviewerRemark(
  _previousState: WorkflowState,
  formData: FormData
): Promise<WorkflowState> {
  const session = await auth();
  const resultId = String(formData.get("resultId") ?? "");
  const teacherRemark = String(formData.get("teacherRemark") ?? "").trim();

  if (!session?.user || !isReviewerRole(session.user.role)) {
    return fail("Only platform admins or proprietors can edit teacher remarks.");
  }

  const result = await prisma.result.findFirst({
    where: { id: resultId, ...resultSchoolWhere(session) },
    select: { id: true, status: true, teacherRemark: true }
  });

  if (!result || result.status === "DRAFT") {
    return fail("Only submitted, reviewed, rejected, or published results can be edited here.");
  }

  await prisma.$transaction([
    prisma.result.update({
      where: { id: result.id },
      data: { teacherRemark }
    }),
    prisma.resultStatusEvent.create({
      data: {
        resultId: result.id,
        from: result.status,
        to: result.status,
        actorId: session.user.id,
        note: "Teacher remarks edited by reviewer."
      }
    })
  ]);

  await writeAuditLog({
    actorId: session.user.id,
    action: "RESULT_REMARK_UPDATED",
    entity: "Result",
    entityId: result.id
  });

  revalidatePath(`/dashboard/review/${result.id}`);
  return ok("Teacher remarks updated.");
}

export async function savePublishedResultEdits(
  _previousState: WorkflowState,
  formData: FormData
): Promise<WorkflowState> {
  const session = await auth();
  const resultId = String(formData.get("resultId") ?? "");

  if (!session?.user || !isReviewerRole(session.user.role)) {
    return fail("Only platform admins or proprietors can edit published results.");
  }

  const subjectIds = formData.getAll("subjectId").map(String);
  const firstTestScores = formData.getAll("firstTest").map(String);
  const secondTestScores = formData.getAll("secondTest").map(String);
  const examScores = formData.getAll("examScore").map(String);

  const parsed = publishedResultEditSchema.safeParse({
      teacherRemark: formData.get("teacherRemark")?.toString(),
      adminRemark: formData.get("adminRemark")?.toString(),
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
    return fail(parsed.error.issues[0]?.message ?? "Please check the score edits.");
  }

  const result = await prisma.result.findFirst({
    where: { id: resultId, ...resultSchoolWhere(session) },
    include: { scores: true }
  });

  if (!result || result.status !== "PUBLISHED") {
    return fail("Only published results can be edited here.");
  }

  const summary = calculateResultSummary(parsed.data.scores);

  await prisma.$transaction([
    prisma.resultVersion.create({
      data: {
        resultId: result.id,
        snapshot: createResultSnapshot(result),
        expiresAt: versionExpiryDate()
      }
    }),
    prisma.result.update({
      where: { id: result.id },
      data: {
        teacherRemark: parsed.data.teacherRemark,
        adminRemark: parsed.data.adminRemark,
        generalComment: parsed.data.generalComment,
        attendancePresent: parsed.data.attendancePresent,
        attendanceTotal: parsed.data.attendanceTotal,
        conduct: parsed.data.conduct,
        nonAcademic: parsed.data.nonAcademic,
        overallTotal: summary.overallTotal,
        average: summary.average,
        finalGrade: summary.finalGrade,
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
      }
    }),
    prisma.resultStatusEvent.create({
      data: {
        resultId: result.id,
        from: "PUBLISHED",
        to: "PUBLISHED",
        actorId: session.user.id,
        note: "Published result edited; old version retained for 21 days."
      }
    })
  ]);

  await writeAuditLog({
    actorId: session.user.id,
    action: "RESULT_PUBLISHED_EDITED",
    entity: "Result",
    entityId: result.id,
    metadata: { previousVersionExpiresInDays: 21 }
  });

  await recalculateClassRankings(
    prisma,
    result.classId,
    result.academicYearId,
    result.termId
  );

  revalidatePath(`/dashboard/review/${result.id}`);
  return ok("Published result updated. Previous version will be kept for 21 days.");
}
