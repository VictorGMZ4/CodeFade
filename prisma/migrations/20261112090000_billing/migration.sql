-- Planes y prueba gratis de cada negocio.
CREATE TYPE "Plan" AS ENUM ('BASICO', 'EQUIPO', 'PRO');

ALTER TABLE "Shop"
  ADD COLUMN "plan" "Plan" NOT NULL DEFAULT 'BASICO',
  ADD COLUMN "trialEndsAt" TIMESTAMP(3),
  ADD COLUMN "paidUntil" TIMESTAMP(3);

-- Los negocios que ya existen empiezan su prueba de 14 días al publicar este cambio.
UPDATE "Shop" SET "trialEndsAt" = NOW() + INTERVAL '14 days';
