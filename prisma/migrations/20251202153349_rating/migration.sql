/*
  Warnings:

  - You are about to drop the column `question` on the `Survey` table. All the data in the column will be lost.
  - You are about to drop the column `response` on the `Survey` table. All the data in the column will be lost.
  - Added the required column `rating` to the `Survey` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Survey" DROP COLUMN "question",
DROP COLUMN "response",
ADD COLUMN     "comment" TEXT,
ADD COLUMN     "rating" INTEGER NOT NULL;
