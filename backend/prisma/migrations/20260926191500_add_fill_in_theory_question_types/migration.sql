-- Migration: Replace SHORT_ANSWER with FILL_IN and THEORY, add expectedAnswer field

-- Step 1: Add new enum values
ALTER TYPE "QuestionType" ADD VALUE IF NOT EXISTS 'FILL_IN';
ALTER TYPE "QuestionType" ADD VALUE IF NOT EXISTS 'THEORY';

-- Step 2: Migrate existing SHORT_ANSWER rows to FILL_IN (closest equivalent)
-- (Must run in a separate transaction after enum values are committed)
COMMIT;
BEGIN;
UPDATE "QuizQuestion" SET type = 'FILL_IN' WHERE type = 'SHORT_ANSWER';

-- Step 3: Add expectedAnswer column
ALTER TABLE "QuizQuestion" ADD COLUMN IF NOT EXISTS "expectedAnswer" TEXT;

-- Note: Removing the SHORT_ANSWER value from the PostgreSQL enum requires
-- recreating the type. Since all rows are migrated and no new rows use it,
-- this is safe to leave in the enum for now. It will be cleaned up in a
-- future migration once Prisma natively supports enum value removal.
