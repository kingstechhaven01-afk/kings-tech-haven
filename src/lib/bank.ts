import type { StoreSettings } from "./site";

export type BankInfo = { ready: boolean; bankName: string; bankAccountName: string; bankAccountNumber: string; whatsapp: string };

/**
 * Bank details for customers. Until real details are saved in Admin → Settings, `ready` is false and the
 * details are blank, so nobody is ever told to pay into the "0000000000" placeholder.
 */
export function bankInfo(s: StoreSettings): BankInfo {
  const number = s.bankAccountNumber.replace(/\s/g, "");
  const ready = /^\d{10}$/.test(number) && !/^0+$/.test(number) && !!s.bankName.trim() && s.bankName !== "Your Bank Name";
  return { ready, bankName: ready ? s.bankName : "", bankAccountName: ready ? s.bankAccountName : "", bankAccountNumber: ready ? number : "", whatsapp: s.whatsapp };
}
