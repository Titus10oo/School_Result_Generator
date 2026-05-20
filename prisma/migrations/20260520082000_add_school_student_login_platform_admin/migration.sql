ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'STUDENT';

ALTER TYPE "AuditAction" ADD VALUE IF NOT EXISTS 'SCHOOL_ONBOARDED';
ALTER TYPE "AuditAction" ADD VALUE IF NOT EXISTS 'USER_ASSIGNED_TO_SCHOOL';
ALTER TYPE "AuditAction" ADD VALUE IF NOT EXISTS 'STUDENT_CREDENTIAL_CREATED';
ALTER TYPE "AuditAction" ADD VALUE IF NOT EXISTS 'STUDENT_CREDENTIALS_PDF_DOWNLOADED';

CREATE TABLE "School" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "address" TEXT,
    "email" TEXT,
    "phone" TEXT,
    "logoPath" TEXT,
    "stampPath" TEXT,
    "resultTemplatePath" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "School_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "School_slug_key" ON "School"("slug");
CREATE INDEX "School_name_idx" ON "School"("name");

ALTER TABLE "User" ADD COLUMN "schoolId" TEXT;
ALTER TABLE "User" ADD COLUMN "teacherClassId" TEXT;
ALTER TABLE "SchoolClass" ADD COLUMN "schoolId" TEXT;
ALTER TABLE "Student" ADD COLUMN "userId" TEXT;
ALTER TABLE "Student" ADD COLUMN "portalEmail" TEXT;
ALTER TABLE "Student" ADD COLUMN "initialPassword" TEXT;

CREATE INDEX "User_schoolId_idx" ON "User"("schoolId");
CREATE INDEX "User_teacherClassId_idx" ON "User"("teacherClassId");
CREATE INDEX "SchoolClass_schoolId_idx" ON "SchoolClass"("schoolId");
CREATE UNIQUE INDEX "Student_userId_key" ON "Student"("userId");
CREATE UNIQUE INDEX "Student_portalEmail_key" ON "Student"("portalEmail");

DROP INDEX IF EXISTS "SchoolClass_name_key";
CREATE UNIQUE INDEX "SchoolClass_schoolId_name_key" ON "SchoolClass"("schoolId", "name");

ALTER TABLE "User" ADD CONSTRAINT "User_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "User" ADD CONSTRAINT "User_teacherClassId_fkey" FOREIGN KEY ("teacherClassId") REFERENCES "SchoolClass"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "SchoolClass" ADD CONSTRAINT "SchoolClass_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Student" ADD CONSTRAINT "Student_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
