/*
  Warnings:

  - You are about to drop the column `folderId` on the `CourseResource` table. All the data in the column will be lost.
  - You are about to drop the `ResourceFolder` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "CourseResource" DROP CONSTRAINT "CourseResource_folderId_fkey";

-- DropForeignKey
ALTER TABLE "ResourceFolder" DROP CONSTRAINT "ResourceFolder_courseOfferingId_fkey";

-- AlterTable
ALTER TABLE "CourseResource" DROP COLUMN "folderId";

-- DropTable
DROP TABLE "ResourceFolder";
