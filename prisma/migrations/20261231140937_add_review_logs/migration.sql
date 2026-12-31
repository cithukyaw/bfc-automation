-- AlterTable
ALTER TABLE "generation_logs" ADD COLUMN     "tokens_used" INTEGER;

-- CreateTable
CREATE TABLE "review_logs" (
    "id" TEXT NOT NULL,
    "post_id" TEXT NOT NULL,
    "revision_attempt" INTEGER NOT NULL,
    "decision" TEXT NOT NULL,
    "issues" TEXT[],
    "suggestions" TEXT[],
    "feedback" TEXT,
    "provider" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "prompt_version" TEXT NOT NULL,
    "tokens_used" INTEGER,
    "duration" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "review_logs_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "review_logs" ADD CONSTRAINT "review_logs_post_id_fkey" FOREIGN KEY ("post_id") REFERENCES "posts"("id") ON DELETE CASCADE ON UPDATE CASCADE;
