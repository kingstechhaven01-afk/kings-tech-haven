import type { Metadata } from "next";
import { CheckoutView } from "./CheckoutView";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default async function CheckoutPage() {
  const user = await getCurrentUser();
  const hasBirthday = user ? !!(await db.birthday.findUnique({ where: { userId: user.id }, select: { id: true } })) : false;
  const addresses = user ? await db.address.findMany({ where: { userId: user.id }, orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }] }) : [];
  return (
    <div className="bg-cloud/50">
      <div className="container-x py-8">
        <h1 className="text-2xl font-extrabold uppercase">Secure checkout</h1>
        <CheckoutView user={user ? { email: user.email, firstName: user.firstName, lastName: user.lastName, phone: user.phone } : null} askBirthday={!hasBirthday} addresses={addresses.map((a) => ({ id: a.id, label: a.label, fullName: a.fullName, phone: a.phone, line1: a.line1, line2: a.line2, city: a.city, state: a.state }))} />
      </div>
    </div>
  );
}
