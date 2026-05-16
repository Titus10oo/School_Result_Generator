import { prisma } from "@/lib/prisma";

export async function parentOwnsStudent(parentId: string, studentId: string) {
  const link = await prisma.parentStudent.findUnique({
    where: {
      parentId_studentId: {
        parentId,
        studentId
      }
    },
    select: { id: true }
  });

  return Boolean(link);
}

export async function getPublishedResultForParent(resultId: string, parentId: string) {
  const result = await prisma.result.findFirst({
    where: {
      id: resultId,
      status: "PUBLISHED",
      student: {
        parents: {
          some: {
            parentId
          }
        }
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
