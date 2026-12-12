import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AccountNav } from "./AccountNav";

export const dynamic = "force-dynamic";

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/account");
  return (
    <div className="container-x grid grid-cols-[minmax(0,1fr)] gap-6 py-8 lg:grid-cols-[240px_minmax(0,1fr)]">
      <AccountNav name={`${user.firstName} ${user.lastName}`} email={user.email} isStaff={user.role !== "CUSTOMER"} />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
