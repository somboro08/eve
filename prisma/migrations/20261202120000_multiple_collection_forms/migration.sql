CREATE TABLE "RecruitmentCampaignForm" (
    "id" TEXT NOT NULL,
    "campaignId" TEXT NOT NULL,
    "formId" TEXT NOT NULL,
    "label" TEXT,
    "purpose" TEXT NOT NULL DEFAULT 'APPLICATION',
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "RecruitmentCampaignForm_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ProgramForm" (
    "id" TEXT NOT NULL,
    "programId" TEXT NOT NULL,
    "formId" TEXT NOT NULL,
    "label" TEXT,
    "purpose" TEXT NOT NULL DEFAULT 'APPLICATION',
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ProgramForm_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "RecruitmentCampaignForm_campaignId_formId_key" ON "RecruitmentCampaignForm"("campaignId", "formId");
CREATE INDEX "RecruitmentCampaignForm_campaignId_order_idx" ON "RecruitmentCampaignForm"("campaignId", "order");
CREATE INDEX "RecruitmentCampaignForm_formId_idx" ON "RecruitmentCampaignForm"("formId");
CREATE UNIQUE INDEX "ProgramForm_programId_formId_key" ON "ProgramForm"("programId", "formId");
CREATE INDEX "ProgramForm_programId_order_idx" ON "ProgramForm"("programId", "order");
CREATE INDEX "ProgramForm_formId_idx" ON "ProgramForm"("formId");

ALTER TABLE "RecruitmentCampaignForm" ADD CONSTRAINT "RecruitmentCampaignForm_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "RecruitmentCampaign"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "RecruitmentCampaignForm" ADD CONSTRAINT "RecruitmentCampaignForm_formId_fkey" FOREIGN KEY ("formId") REFERENCES "Form"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ProgramForm" ADD CONSTRAINT "ProgramForm_programId_fkey" FOREIGN KEY ("programId") REFERENCES "Program"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ProgramForm" ADD CONSTRAINT "ProgramForm_formId_fkey" FOREIGN KEY ("formId") REFERENCES "Form"("id") ON DELETE CASCADE ON UPDATE CASCADE;

INSERT INTO "RecruitmentCampaignForm" ("id", "campaignId", "formId", "purpose", "order")
SELECT 'rcf_' || "id", "id", "formId", 'APPLICATION', 0 FROM "RecruitmentCampaign" WHERE "formId" IS NOT NULL
ON CONFLICT ("campaignId", "formId") DO NOTHING;

INSERT INTO "ProgramForm" ("id", "programId", "formId", "purpose", "order")
SELECT 'pf_' || "id", "id", "formId", 'APPLICATION', 0 FROM "Program" WHERE "formId" IS NOT NULL
ON CONFLICT ("programId", "formId") DO NOTHING;
