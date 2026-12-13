-- Los negocios que ya tenían Equipo o Pro conservan el límite que pagaron:
-- Equipo era hasta 5 profesionales; Pro no tenía límite y ahora llega a 20.
UPDATE "Shop" SET "barberSeats" = 5 WHERE "plan" = 'EQUIPO' AND "barberSeats" IS NULL;
UPDATE "Shop" SET "barberSeats" = 20 WHERE "plan" = 'PRO' AND "barberSeats" IS NULL;

-- Un pago pendiente creado con los precios anteriores no trae la cantidad de
-- profesionales: se cierra para que no active un plan distinto al que se cobró.
UPDATE "Payment" SET "status" = 'ERROR' WHERE "status" = 'PENDING' AND "barbers" IS NULL;
