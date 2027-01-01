-- AlterTable
ALTER TABLE "posts" ADD COLUMN     "image_generated_at" TIMESTAMP(3),
ADD COLUMN     "image_prompt" TEXT,
ADD COLUMN     "image_provider" TEXT;
