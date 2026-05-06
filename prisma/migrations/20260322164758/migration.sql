-- CreateTable
CREATE TABLE "MarketplaceProfile" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "bio" TEXT,
    "headline" TEXT,
    "profilePictureUrl" TEXT,
    "portfolioUrls" JSONB,
    "skills" JSONB,
    "servicesOffered" JSONB,
    "hourlyRate" REAL,
    "dailyRate" REAL,
    "projectRate" REAL,
    "currency" TEXT,
    "availabilityStatus" TEXT,
    "responseTime" TEXT,
    "listAsTalent" BOOLEAN NOT NULL DEFAULT false,
    "listAsProvider" BOOLEAN NOT NULL DEFAULT false,
    "listAsSponsor" BOOLEAN NOT NULL DEFAULT false,
    "experienceYears" INTEGER,
    "certifications" JSONB,
    "companyName" TEXT,
    "companyWebsite" TEXT,
    "industry" TEXT,
    "sponsorshipInterests" JSONB,
    "minSponsorshipAmount" REAL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "MarketplaceProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_EventAsset" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "description" TEXT,
    "code" TEXT,
    "category" TEXT,
    "visibility" TEXT NOT NULL DEFAULT 'ALL',
    "version" INTEGER NOT NULL DEFAULT 1,
    "eventId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "EventAsset_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_EventAsset" ("category", "description", "eventId", "id", "name", "type", "url", "version", "visibility") SELECT "category", "description", "eventId", "id", "name", "type", "url", "version", "visibility" FROM "EventAsset";
DROP TABLE "EventAsset";
ALTER TABLE "new_EventAsset" RENAME TO "EventAsset";
CREATE UNIQUE INDEX "EventAsset_code_key" ON "EventAsset"("code");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "MarketplaceProfile_userId_key" ON "MarketplaceProfile"("userId");
