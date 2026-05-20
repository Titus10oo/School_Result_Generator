import { prisma } from "@/lib/prisma";

export async function getPublishedResultForStudentUser(
  resultId: string,
  userId: string
) {
  const result = await prisma.result.findFirst({
    where: {
      id: resultId,
      status: "PUBLISHED",
      student: {
        userId
      }
    },
    include: {
      student: true,
      class: true,
      academicYear: true,
      term: true,
      scores: {
        include: { subject: true },
        orderBy: { subject: { name: "asc" } }
      },
      publishedBy: true
    }
  });

  return result;
}
