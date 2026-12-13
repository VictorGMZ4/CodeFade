ALTER TABLE "Appointment"
  ADD COLUMN "reviewRequestedAt" TIMESTAMP(3),
  ADD COLUMN "reviewToken" TEXT;
CREATE UNIQUE INDEX "Appointment_reviewToken_key" ON "Appointment" ("reviewToken");
CREATE INDEX "Appointment_reviewRequestedAt_endsAt_idx" ON "Appointment" ("reviewRequestedAt", "endsAt");

CREATE TABLE "Review" (
  "id" TEXT PRIMARY KEY,
  "shopId" TEXT NOT NULL REFERENCES "Shop"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "appointmentId" TEXT NOT NULL REFERENCES "Appointment"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "customerName" TEXT NOT NULL,
  "rating" INTEGER NOT NULL CHECK ("rating" BETWEEN 1 AND 5),
  "comment" VARCHAR(500),
  "hiddenAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX "Review_appointmentId_key" ON "Review" ("appointmentId");
CREATE INDEX "Review_shopId_createdAt_idx" ON "Review" ("shopId", "createdAt");
