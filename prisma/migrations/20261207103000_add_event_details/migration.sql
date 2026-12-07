-- Create EventCategory enum
CREATE TYPE "EventCategory" AS ENUM (
    'LIVE_MUSIC',
    'EVENTS',
    'NIGHTLIFE'
);

-- Add missing Event fields
ALTER TABLE "Event"
    ADD COLUMN "category" "EventCategory" NOT NULL DEFAULT 'EVENTS',
    ADD COLUMN "city" TEXT NOT NULL DEFAULT 'mindelo',
    ADD COLUMN "venueName" TEXT,
    ADD COLUMN "venueAddress" TEXT,
    ADD COLUMN "venueMapUrl" TEXT,
    ADD COLUMN "bookingWhatsapp" TEXT,
    ADD COLUMN "tickets" JSONB NOT NULL DEFAULT '[]'::jsonb,
    ADD COLUMN "highlights" JSONB NOT NULL DEFAULT '[]'::jsonb,
    ADD COLUMN "policy" JSONB NOT NULL DEFAULT '[]'::jsonb;
