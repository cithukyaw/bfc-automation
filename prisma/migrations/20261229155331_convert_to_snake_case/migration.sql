/*
  Warnings:

  - You are about to drop the column `agentName` on the `generation_logs` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `generation_logs` table. All the data in the column will be lost.
  - You are about to drop the column `errorMessage` on the `generation_logs` table. All the data in the column will be lost.
  - You are about to drop the column `postId` on the `generation_logs` table. All the data in the column will be lost.
  - You are about to drop the column `promptVersion` on the `generation_logs` table. All the data in the column will be lost.
  - You are about to drop the column `approvedAt` on the `posts` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `posts` table. All the data in the column will be lost.
  - You are about to drop the column `facebookPostId` on the `posts` table. All the data in the column will be lost.
  - You are about to drop the column `imageKey` on the `posts` table. All the data in the column will be lost.
  - You are about to drop the column `imageUrl` on the `posts` table. All the data in the column will be lost.
  - You are about to drop the column `publishedAt` on the `posts` table. All the data in the column will be lost.
  - You are about to drop the column `topicId` on the `posts` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `posts` table. All the data in the column will be lost.
  - You are about to drop the column `weeklyCycleKey` on the `posts` table. All the data in the column will be lost.
  - You are about to drop the column `attemptAt` on the `publishing_logs` table. All the data in the column will be lost.
  - You are about to drop the column `errorMessage` on the `publishing_logs` table. All the data in the column will be lost.
  - You are about to drop the column `facebookResponse` on the `publishing_logs` table. All the data in the column will be lost.
  - You are about to drop the column `postId` on the `publishing_logs` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `topics` table. All the data in the column will be lost.
  - You are about to drop the column `usedAt` on the `topics` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[weekly_cycle_key]` on the table `posts` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `agent_name` to the `generation_logs` table without a default value. This is not possible if the table is not empty.
  - Added the required column `post_id` to the `generation_logs` table without a default value. This is not possible if the table is not empty.
  - Added the required column `topic_id` to the `posts` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `posts` table without a default value. This is not possible if the table is not empty.
  - Added the required column `weekly_cycle_key` to the `posts` table without a default value. This is not possible if the table is not empty.
  - Added the required column `post_id` to the `publishing_logs` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "generation_logs" DROP CONSTRAINT "generation_logs_postId_fkey";

-- DropForeignKey
ALTER TABLE "posts" DROP CONSTRAINT "posts_topicId_fkey";

-- DropForeignKey
ALTER TABLE "publishing_logs" DROP CONSTRAINT "publishing_logs_postId_fkey";

-- DropIndex
DROP INDEX "posts_weeklyCycleKey_key";

-- AlterTable
ALTER TABLE "generation_logs" DROP COLUMN "agentName",
DROP COLUMN "createdAt",
DROP COLUMN "errorMessage",
DROP COLUMN "postId",
DROP COLUMN "promptVersion",
ADD COLUMN     "agent_name" TEXT NOT NULL,
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "error_message" TEXT,
ADD COLUMN     "post_id" TEXT NOT NULL,
ADD COLUMN     "prompt_version" TEXT;

-- AlterTable
ALTER TABLE "posts" DROP COLUMN "approvedAt",
DROP COLUMN "createdAt",
DROP COLUMN "facebookPostId",
DROP COLUMN "imageKey",
DROP COLUMN "imageUrl",
DROP COLUMN "publishedAt",
DROP COLUMN "topicId",
DROP COLUMN "updatedAt",
DROP COLUMN "weeklyCycleKey",
ADD COLUMN     "approved_at" TIMESTAMP(3),
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "facebook_post_id" TEXT,
ADD COLUMN     "image_key" TEXT,
ADD COLUMN     "image_url" TEXT,
ADD COLUMN     "published_at" TIMESTAMP(3),
ADD COLUMN     "topic_id" TEXT NOT NULL,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "weekly_cycle_key" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "publishing_logs" DROP COLUMN "attemptAt",
DROP COLUMN "errorMessage",
DROP COLUMN "facebookResponse",
DROP COLUMN "postId",
ADD COLUMN     "attempt_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "error_message" TEXT,
ADD COLUMN     "facebook_response" TEXT,
ADD COLUMN     "post_id" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "topics" DROP COLUMN "createdAt",
DROP COLUMN "usedAt",
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "used_at" TIMESTAMP(3);

-- CreateIndex
CREATE UNIQUE INDEX "posts_weekly_cycle_key_key" ON "posts"("weekly_cycle_key");

-- AddForeignKey
ALTER TABLE "posts" ADD CONSTRAINT "posts_topic_id_fkey" FOREIGN KEY ("topic_id") REFERENCES "topics"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "generation_logs" ADD CONSTRAINT "generation_logs_post_id_fkey" FOREIGN KEY ("post_id") REFERENCES "posts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "publishing_logs" ADD CONSTRAINT "publishing_logs_post_id_fkey" FOREIGN KEY ("post_id") REFERENCES "posts"("id") ON DELETE CASCADE ON UPDATE CASCADE;
