-- Government logins (minister / MLA / officer) and complaint routing.
ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'MINISTER';
ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'MLA';
ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'OFFICER';

DO $$ BEGIN
  CREATE TYPE "GovLevel" AS ENUM ('STATE', 'DISTRICT', 'TALUK', 'VILLAGE');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

ALTER TABLE "User"
  ADD COLUMN IF NOT EXISTS "designation" TEXT,
  ADD COLUMN IF NOT EXISTS "department" TEXT,
  ADD COLUMN IF NOT EXISTS "govLevel" "GovLevel",
  ADD COLUMN IF NOT EXISTS "taluk" TEXT,
  ADD COLUMN IF NOT EXISTS "village" TEXT,
  ADD COLUMN IF NOT EXISTS "constituency" TEXT;

ALTER TABLE "IssueReport"
  ADD COLUMN IF NOT EXISTS "department" TEXT,
  ADD COLUMN IF NOT EXISTS "district" TEXT,
  ADD COLUMN IF NOT EXISTS "taluk" TEXT,
  ADD COLUMN IF NOT EXISTS "village" TEXT,
  ADD COLUMN IF NOT EXISTS "constituency" TEXT;

CREATE INDEX IF NOT EXISTS "IssueReport_department_idx" ON "IssueReport"("department");
CREATE INDEX IF NOT EXISTS "IssueReport_district_idx" ON "IssueReport"("district");

-- Neighbourhood board "me too" support
CREATE TABLE IF NOT EXISTS "IssueUpvote" (
  "id" SERIAL PRIMARY KEY,
  "issueId" INTEGER NOT NULL REFERENCES "IssueReport"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "userId" INTEGER NOT NULL REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX IF NOT EXISTS "IssueUpvote_issueId_userId_key" ON "IssueUpvote"("issueId", "userId");
CREATE INDEX IF NOT EXISTS "IssueUpvote_issueId_idx" ON "IssueUpvote"("issueId");
