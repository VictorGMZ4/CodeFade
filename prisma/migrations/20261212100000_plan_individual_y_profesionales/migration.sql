-- Plan Individual (1 profesional) y cantidad de profesionales contratados.
ALTER TYPE "Plan" ADD VALUE 'INDIVIDUAL' BEFORE 'BASICO';
ALTER TABLE "Shop" ADD COLUMN "barberSeats" INTEGER;
ALTER TABLE "Payment" ADD COLUMN "barbers" INTEGER;
