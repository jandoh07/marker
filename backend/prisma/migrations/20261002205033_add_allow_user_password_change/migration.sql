/*
  Warnings:

  - The values [SHORT_ANSWER] on the enum `QuestionType` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "QuestionType_new" AS ENUM ('MULTIPLE_CHOICE', 'FILL_IN', 'THEORY');
ALTER TABLE "public"."QuizQuestion" ALTER COLUMN "type" DROP DEFAULT;
ALTER TABLE "QuizQuestion" ALTER COLUMN "type" TYPE "QuestionType_new" USING ("type"::text::"QuestionType_new");
ALTER TYPE "QuestionType" RENAME TO "QuestionType_old";
ALTER TYPE "QuestionType_new" RENAME TO "QuestionType";
DROP TYPE "public"."QuestionType_old";
ALTER TABLE "QuizQuestion" ALTER COLUMN "type" SET DEFAULT 'MULTIPLE_CHOICE';
COMMIT;

-- AlterTable
ALTER TABLE "InstitutionSettings" ADD COLUMN     "allowUserPasswordChange" BOOLEAN NOT NULL DEFAULT false;
