import type { PrismaClient, ResultSubjectScore } from "@prisma/client";

export type ScoreInput = Pick<
  ResultSubjectScore,
  "firstTest" | "secondTest" | "examScore"
>;

export const gradeBands = [
  { min: 90, label: "Exceptional" },
  { min: 75, label: "Excellent" },
  { min: 60, label: "Good" },
  { min: 50, label: "Fair" },
  { min: 0, label: "Poor" }
];

export function subjectTotal(score: ScoreInput) {
  return score.firstTest + score.secondTest + score.examScore;
}

export function gradeForPercentage(percentage: number) {
  return gradeBands.find((band) => percentage >= band.min)?.label ?? "Poor";
}

export function calculateResultSummary(scores: ScoreInput[]) {
  const totals = scores.map(subjectTotal);
  const overallTotal = totals.reduce((sum, total) => sum + total, 0);
  const average = scores.length ? overallTotal / scores.length : 0;

  return {
    overallTotal,
    average,
    finalGrade: gradeForPercentage(average)
  };
}

export async function recalculateClassRankings(
  prisma: PrismaClient,
  classId: string,
  academicYearId: string,
  termId: string
) {
  const results = await prisma.result.findMany({
    where: {
      classId,
      academicYearId,
      termId
    },
    orderBy: [
      { average: "desc" },
      { overallTotal: "desc" },
      { updatedAt: "asc" }
    ],
    select: {
      id: true,
      average: true,
      overallTotal: true
    }
  });

  let currentRank = 0;
  let previousAverage: number | null = null;
  let previousTotal: number | null = null;

  for (const [index, result] of results.entries()) {
    const isTie =
      previousAverage === result.average && previousTotal === result.overallTotal;

    if (!isTie) {
      currentRank = index + 1;
    }

    await prisma.result.update({
      where: { id: result.id },
      data: { classRank: currentRank }
    });

    previousAverage = result.average;
    previousTotal = result.overallTotal;
  }
}
