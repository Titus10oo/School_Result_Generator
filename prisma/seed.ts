import { PrismaClient, Role } from "@prisma/client";
import { hashPassword } from "../lib/auth/password";

const prisma = new PrismaClient();

const users = [
  {
    name: "Titus Teacher",
    email: "teacher@school.test",
    role: Role.TEACHER,
    password: "TeacherPass123!"
  },
  {
    name: "Titus Admin",
    email: "admin@school.test",
    role: Role.ADMIN,
    password: "AdminPass123!"
  },
  {
    name: "Titus Proprietor",
    email: "proprietor@school.test",
    role: Role.PROPRIETOR,
    password: "ProprietorPass123!"
  },
  {
    name: "Titus Director",
    email: "director@school.test",
    role: Role.DIRECTOR,
    password: "DirectorPass123!"
  },
  {
    name: "Titus Parent",
    email: "parent@school.test",
    role: Role.PARENT,
    password: "ParentPass123!"
  }
];

async function main() {
  for (const user of users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {
        name: user.name,
        role: user.role,
        isActive: true,
        passwordHash: await hashPassword(user.password)
      },
      create: {
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: true,
        passwordHash: await hashPassword(user.password)
      }
    });
  }

  const academicYear = await prisma.academicYear.upsert({
    where: { name: "2025/2026" },
    update: {},
    create: {
      name: "2025/2026",
      startsAt: new Date("2025-09-01"),
      endsAt: new Date("2026-07-31")
    }
  });

  await prisma.term.upsert({
    where: {
      name_academicYearId: {
        name: "First Term",
        academicYearId: academicYear.id
      }
    },
    update: {},
    create: {
      name: "First Term",
      academicYearId: academicYear.id,
      startsAt: new Date("2025-09-01"),
      endsAt: new Date("2025-12-12")
    }
  });

  const primaryFive = await prisma.schoolClass.upsert({
    where: { name: "Primary 5" },
    update: {},
    create: { name: "Primary 5" }
  });

  const students = [
    { firstName: "Ada", lastName: "Okafor", admissionNumber: "STU-001" },
    { firstName: "Chinedu", lastName: "Nwosu", admissionNumber: "STU-002" },
    { firstName: "Amina", lastName: "Bello", admissionNumber: "STU-003" }
  ];

  for (const student of students) {
    await prisma.student.upsert({
      where: { admissionNumber: student.admissionNumber },
      update: {
        firstName: student.firstName,
        lastName: student.lastName,
        classId: primaryFive.id
      },
      create: {
        ...student,
        classId: primaryFive.id
      }
    });
  }

  for (const subject of ["Mathematics", "English Language", "Basic Science"]) {
    const savedSubject = await prisma.subject.upsert({
      where: { name: subject },
      update: {},
      create: { name: subject }
    });

    await prisma.classSubject.upsert({
      where: {
        classId_subjectId: {
          classId: primaryFive.id,
          subjectId: savedSubject.id
        }
      },
      update: {},
      create: {
        classId: primaryFive.id,
        subjectId: savedSubject.id
      }
    });
  }

  const parent = await prisma.user.findUnique({
    where: { email: "parent@school.test" }
  });

  if (parent) {
    const seededStudents = await prisma.student.findMany({
      where: {
        admissionNumber: { in: students.map((student) => student.admissionNumber) }
      }
    });

    for (const student of seededStudents) {
      await prisma.parentStudent.upsert({
        where: {
          parentId_studentId: {
            parentId: parent.id,
            studentId: student.id
          }
        },
        update: {},
        create: {
          parentId: parent.id,
          studentId: student.id
        }
      });
    }
  }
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
