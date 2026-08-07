/*
  Warnings:

  - You are about to drop the column `termId` on the `Enrollment` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[userId,courseOfferingId]` on the table `Enrollment` will be added. If there are existing duplicate values, this will fail.

*/
-- DropForeignKey
ALTER TABLE "Enrollment" DROP CONSTRAINT "Enrollment_termId_fkey";

-- DropIndex
DROP INDEX "Enrollment_userId_courseOfferingId_termId_key";

-- AlterTable
ALTER TABLE "Enrollment" DROP COLUMN "termId";

-- CreateIndex
CREATE UNIQUE INDEX "Enrollment_userId_courseOfferingId_key" ON "Enrollment"("userId", "courseOfferingId");
