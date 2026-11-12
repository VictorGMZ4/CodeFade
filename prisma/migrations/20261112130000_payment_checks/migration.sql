-- Reglas de integridad de pagos y códigos.
ALTER TABLE "Payment"
  ADD CONSTRAINT "Payment_amountCents_check" CHECK ("amountCents" >= 0),
  ADD CONSTRAINT "Payment_months_check" CHECK ("months" IN (1, 3, 6, 12));
ALTER TABLE "DiscountCode"
  ADD CONSTRAINT "DiscountCode_uses_check" CHECK ("uses" >= 0),
  ADD CONSTRAINT "DiscountCode_maxUses_check" CHECK ("maxUses" IS NULL OR "maxUses" > 0);
