BEGIN;

ALTER TABLE "Shop"
  ADD COLUMN "hoursReviewedAt" TIMESTAMP(3),
  ADD COLUMN "linkSharedAt" TIMESTAMP(3),
  ADD COLUMN "guideDismissedAt" TIMESTAMP(3);

-- Reserve la guía para los registros nuevos, incluso si un negocio anterior no tiene logo.
UPDATE "Shop"
SET "hoursReviewedAt" = now(), "linkSharedAt" = now(), "guideDismissedAt" = now();

COMMIT;
