ALTER TYPE "ResultStatus" ADD VALUE IF NOT EXISTS 'REJECTED';

ALTER TABLE "Result"
ADD COLUMN "reviewedAt" TIMESTAMP(3),
ADD COLUMN "publishedAt" TIMESTAMP(3),
ADD COLUMN "reviewedById" TEXT,
ADD COLUMN "publishedById" TEXT,
ADD COLUMN "reviewComment" TEXT,
ADD COLUMN "rejectionReason" TEXT;

CREATE TABLE "ResultVersion" (
    "id" TEXT NOT NULL,
    "resultId" TEXT NOT NULL,
    "snapshot" JSONB NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ResultVersion_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ResultStatusEvent" (
    "id" TEXT NOT NULL,
    "resultId" TEXT NOT NULL,
    "from" "ResultStatus",
    "to" "ResultStatus" NOT NULL,
    "note" TEXT,
    "actorId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ResultStatusEvent_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ResultVersion_expiresAt_idx" ON "ResultVersion"("expiresAt");
CREATE INDEX "ResultVersion_resultId_idx" ON "ResultVersion"("resultId");
CREATE INDEX "ResultStatusEvent_resultId_idx" ON "ResultStatusEvent"("resultId");
CREATE INDEX "ResultStatusEvent_actorId_idx" ON "ResultStatusEvent"("actorId");

ALTER TABLE "Result"
ADD CONSTRAINT "Result_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "Result"
ADD CONSTRAINT "Result_publishedById_fkey" FOREIGN KEY ("publishedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "ResultVersion"
ADD CONSTRAINT "ResultVersion_resultId_fkey" FOREIGN KEY ("resultId") REFERENCES "Result"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ResultStatusEvent"
ADD CONSTRAINT "ResultStatusEvent_resultId_fkey" FOREIGN KEY ("resultId") REFERENCES "Result"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ResultStatusEvent"
ADD CONSTRAINT "ResultStatusEvent_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
