ALTER TABLE "FormResponse" ADD COLUMN "completedAt" TIMESTAMP(3);
ALTER TABLE "FormResponse" ADD COLUMN "respondentToken" TEXT;

-- Existing responses are completed submissions.
UPDATE "FormResponse" SET "completedAt" = "createdAt" WHERE "completedAt" IS NULL;

CREATE UNIQUE INDEX "FormResponse_formId_respondentToken_key" ON "FormResponse"("formId", "respondentToken");
CREATE INDEX "FormResponse_formId_completedAt_idx" ON "FormResponse"("formId", "completedAt");
