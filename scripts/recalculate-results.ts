import { prisma } from "../lib/prisma";
import {
  calculateResultSummary,
  gradeForPercentage,
  recalculateClassRankings,
  subjectTotal
} from "../lib/results/calculations";

async function main() {
  const results = await prisma.result.findMany({
    include: { scores: true }
  });

  const rankingGroups = new Set<string>();

  for (const result of results) {
    const summary = calculateResultSummary(result.scores);

    await prisma.result.update({
      where: { id: result.id },
      data: {
        overallTotal: summary.overallTotal,
        average: summary.average,
        finalGrade: summary.finalGrade,
        scores: {
          update: result.scores.map((score) => ({
            where: { id: score.id },
            data: {
              total: subjectTotal(score),
              grade: gradeForPercentage(subjectTotal(score))
            }
          }))
        }
      }
    });

    rankingGroups.add(
      `${result.classId}|${result.academicYearId}|${result.termId}`
    );
  }

  for (const group of rankingGroups) {
    const [classId, academicYearId, termId] = group.split("|");
    await recalculateClassRankings(prisma, classId, academicYearId, termId);
  }

  console.log(`Recalculated ${results.length} result(s).`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
