import { ok, route } from "@/lib/api";
import { paymentConfig } from "@/lib/payments";
import { getSettings } from "@/lib/settings";
import { db } from "@/lib/db";

/** Which payment methods are switched on, bank details and delivery zones. */
export const GET = route(async () => {
  const cfg = paymentConfig();
  const s = await getSettings();
  const zones = await db.deliveryZone.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } });
  return ok({
    payments: {
      PAYSTACK: { enabled: cfg.paystack },
      FLUTTERWAVE: { enabled: cfg.flutterwave },
      BANK_TRANSFER: { enabled: true, bankName: s.bankName, accountName: s.bankAccountName, accountNumber: s.bankAccountNumber },
      PAY_ON_DELIVERY: { enabled: true, states: s.payOnDeliveryStates.split(",").map((x) => x.trim()).filter(Boolean) },
    },
    simulator: cfg.simulator,
    pickupAddress: s.address,
    zones: zones.map((z) => ({ name: z.name, states: z.states, fee: z.fee, etaText: z.etaText, freeAbove: z.freeAbove })),
  });
});
