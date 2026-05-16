import type { Result, ResultSubjectScore } from "@prisma/client";

type ResultWithScores = Result & {
  scores: ResultSubjectScore[];
};

export function createResultSnapshot(result: ResultWithScores) {
  return {
    result: {
      id: result.id,
      status: result.status,
      studentId: result.studentId,
      classId: result.classId,
      academicYearId: result.academicYearId,
      termId: result.termId,
      createdById: result.createdById,
      teacherRemark: result.teacherRemark,
      reviewedAt: result.reviewedAt,
      publishedAt: result.publishedAt,
      reviewedById: result.reviewedById,
      publishedById: result.publishedById,
      reviewComment: result.reviewComment,
      rejectionReason: result.rejectionReason,
      adminRemark: result.adminRemark,
      generalComment: result.generalComment,
      attendancePresent: result.attendancePresent,
      attendanceTotal: result.attendanceTotal,
      conduct: result.conduct,
      nonAcademic: result.nonAcademic,
      overallTotal: result.overallTotal,
      average: result.average,
      classRank: result.classRank,
      finalGrade: result.finalGrade,
      updatedAt: result.updatedAt
    },
    scores: result.scores.map((score) => ({
      subjectId: score.subjectId,
      firstTest: score.firstTest,
      secondTest: score.secondTest,
      examScore: score.examScore,
      total: score.total,
      grade: score.grade
    }))
  };
}

export function versionExpiryDate() {
  const expiry = new Date();
  expiry.setDate(expiry.getDate() + 21);
  return expiry;
}
