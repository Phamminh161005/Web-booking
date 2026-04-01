/*
  Warnings:

  - Made the column `startDate` on table `Tour` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "Tour" ALTER COLUMN "startDate" SET NOT NULL;
