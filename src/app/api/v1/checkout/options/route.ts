import { ok, route } from "@/lib/api";
import { paymentConfig } from "@/lib/payments";
import { getSettings } from "@/lib/settings";
import { bankInfo } from "@/lib/bank";
import { db } from "@/lib/db";

/** Which payment methods are switched on, bank details and delivery zones. */
export const GET = route(async () => {
  const cfg = paymentConfig();
  const s = await getSettings();
  const bank = bankInfo(s);
  const zones = await db.deliveryZone.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } });
  return ok({
    payments: {
      PAYSTACK: { enabled: cfg.paystack },
      FLUTTERWAVE: { enabled: cfg.flutterwave },
      BANK_TRANSFER: { enabled: true, ready: bank.ready, bankName: bank.bankName, accountName: bank.bankAccountName, accountNumber: bank.bankAccountNumber },
      PAY_ON_DELIVERY: { enabled: true, states: s.payOnDeliveryStates.split(",").map((x) => x.trim()).filter(Boolean) },
    },
    simulator: cfg.simulator,
    pickupAddress: s.address,
    zones: zones.map((z) => ({ name: z.name, states: z.states, fee: z.fee, etaText: z.etaText, freeAbove: z.freeAbove })),
  });
});
