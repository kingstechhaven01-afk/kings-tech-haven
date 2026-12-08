import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { AddressBook } from "./AddressBook";

export const metadata = { title: "Addresses" };

export default async function AddressesPage() {
  const user = (await getCurrentUser())!;
  const list = await db.address.findMany({ where: { userId: user.id }, orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }] });
  return <AddressBook initial={list.map((a) => ({ id: a.id, label: a.label, fullName: a.fullName, phone: a.phone, line1: a.line1, line2: a.line2 ?? "", city: a.city, state: a.state, isDefault: a.isDefault }))} />;
}
