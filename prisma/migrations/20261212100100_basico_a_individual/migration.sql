-- El Básico anterior era de 1 profesional: esos negocios pasan a Individual.
-- Va en una migración aparte porque PostgreSQL no deja usar un valor nuevo de
-- un enum en la misma transacción en que se crea.
UPDATE "Shop" SET "plan" = 'INDIVIDUAL' WHERE "plan" = 'BASICO';
ALTER TABLE "Shop" ALTER COLUMN "plan" SET DEFAULT 'INDIVIDUAL';
