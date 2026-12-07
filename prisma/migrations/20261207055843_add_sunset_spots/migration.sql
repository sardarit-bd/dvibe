-- CreateEnum
CREATE TYPE "SunsetSpotStatus" AS ENUM ('DRAFT', 'PUBLISHED');

-- CreateTable
CREATE TABLE "SunsetSpot" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "location" TEXT NOT NULL,
    "bestTime" TEXT NOT NULL,
    "image" TEXT NOT NULL,
    "mapUrl" TEXT NOT NULL,
    "status" "SunsetSpotStatus" NOT NULL DEFAULT 'PUBLISHED',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SunsetSpot_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SunsetSpot_status_sortOrder_idx" ON "SunsetSpot"("status", "sortOrder");
