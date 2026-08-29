/*
  Warnings:

  - You are about to drop the column `fileUrl` on the `AssignmentSubmission` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Assignment" ADD COLUMN     "attachments" JSONB,
ALTER COLUMN "description" DROP NOT NULL;

-- AlterTable
ALTER TABLE "AssignmentSubmission" DROP COLUMN "fileUrl",
ADD COLUMN     "attachments" JSONB,
ADD COLUMN     "description" TEXT;
