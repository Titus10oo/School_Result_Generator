import { PrismaClient, Role } from "@prisma/client";
import { hashPassword } from "../lib/auth/password";

const prisma = new PrismaClient();

const users = [
  {
    name: "Titus Super Admin",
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
    name: "Titus Teacher",
    email: "teacher@school.test",
    role: Role.TEACHER,
    password: "TeacherPass123!"
  }
];

async function main() {
  const school = await prisma.school.upsert({
    where: { slug: "ango-crystal-academy" },
    update: {
      name: "Ango Crystal Academy",
      address: "Asaba",
      logoPath: "/school-assets/ango-logo-transparent.png",
      stampPath: "/school-assets/ango-stamp-transparent-tilted-left-60.png"
    },
    create: {
      name: "Ango Crystal Academy",
      slug: "ango-crystal-academy",
      address: "Asaba",
      logoPath: "/school-assets/ango-logo-transparent.png",
      stampPath: "/school-assets/ango-stamp-transparent-tilted-left-60.png"
    }
  });

  for (const user of users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {
        name: user.name,
        role: user.role,
        schoolId: user.role === Role.ADMIN ? null : school.id,
        isActive: true,
        passwordHash: await hashPassword(user.password)
      },
      create: {
        name: user.name,
        email: user.email,
        role: user.role,
        schoolId: user.role === Role.ADMIN ? null : school.id,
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
    where: {
      schoolId_name: {
        schoolId: school.id,
        name: "Primary 5"
      }
    },
    update: {},
    create: { name: "Primary 5", schoolId: school.id }
  });

  const students = [
    { firstName: "Ada", lastName: "Okafor", admissionNumber: "STU-001" },
    { firstName: "Chinedu", lastName: "Nwosu", admissionNumber: "STU-002" },
    { firstName: "Amina", lastName: "Bello", admissionNumber: "STU-003" }
  ];

  for (const student of students) {
    const portalEmail = `${student.admissionNumber.toLowerCase()}@student.local`;
    const initialPassword = `${student.admissionNumber}!2026`;
    const studentUser = await prisma.user.upsert({
      where: { email: portalEmail },
      update: {
        name: `${student.firstName} ${student.lastName}`,
        role: Role.STUDENT,
        schoolId: school.id,
        passwordHash: await hashPassword(initialPassword),
        isActive: true
      },
      create: {
        name: `${student.firstName} ${student.lastName}`,
        email: portalEmail,
        role: Role.STUDENT,
        schoolId: school.id,
        passwordHash: await hashPassword(initialPassword),
        isActive: true
      }
    });

    await prisma.student.upsert({
      where: { admissionNumber: student.admissionNumber },
      update: {
        firstName: student.firstName,
        lastName: student.lastName,
        classId: primaryFive.id,
        userId: studentUser.id,
        portalEmail,
        initialPassword
      },
      create: {
        ...student,
        classId: primaryFive.id,
        userId: studentUser.id,
        portalEmail,
        initialPassword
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

  await prisma.user.updateMany({
    where: { email: "teacher@school.test" },
    data: { teacherClassId: primaryFive.id }
  });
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
