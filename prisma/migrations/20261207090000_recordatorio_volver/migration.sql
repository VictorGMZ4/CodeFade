ALTER TABLE "Service" ADD COLUMN "returnAfterDays" INTEGER CHECK ("returnAfterDays" BETWEEN 7 AND 180);
ALTER TABLE "Customer" ADD COLUMN "returnRemindersOffAt" TIMESTAMP(3);
ALTER TABLE "Appointment" ADD COLUMN "returnReminderSentAt" TIMESTAMP(3);
CREATE INDEX "Appointment_returnReminderSentAt_startsAt_idx" ON "Appointment" ("returnReminderSentAt", "startsAt");
