"use client";
import { useRouter } from "next/navigation";
import { api } from "@/lib/client";
import { formatDate, formatNaira } from "@/lib/format";
import { td, th } from "@/components/admin/ui";
import { useStore } from "@/components/store/StoreProvider";

type U = { id: string; email: string; firstName: string; lastName: string; phone: string | null; role: string; isActive: boolean; createdAt: string; orders: number; spent: number };

export function CustomerTable({ users, meId, isAdmin }: { users: U[]; meId: string; isAdmin: boolean }) {
  const router = useRouter();
  const { toast } = useStore();
  const patch = async (id: string, json: object) => {
    try { await api(`/admin/customers/${id}`, { method: "PATCH", json }); toast({ title: "Customer updated", tone: "success" }); router.refresh(); }
    catch (e) { toast({ title: "Couldn't update", body: (e as Error).message, tone: "error" }); }
  };
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-white">
      <table className="w-full min-w-[820px] text-sm">
        <thead><tr className="border-b border-line"><th className={th}>Name</th><th className={th}>Contact</th><th className={th}>Orders</th><th className={th}>Spent</th><th className={th}>Joined</th><th className={th}>Role</th><th className={th}>Account</th></tr></thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id} className="border-b border-line last:border-0">
              <td className={`${td} font-semibold text-navy`}>{u.firstName} {u.lastName}</td>
              <td className={td}><a href={`mailto:${u.email}`} className="text-blue">{u.email}</a><br /><span className="text-xs text-muted">{u.phone}</span></td>
              <td className={td}>{u.orders}</td>
              <td className={td}>{formatNaira(u.spent)}</td>
              <td className={td}><span className="text-xs">{formatDate(u.createdAt)}</span></td>
              <td className={td}>
                <select aria-label="Role" disabled={!isAdmin || u.id === meId} defaultValue={u.role} onChange={(e) => patch(u.id, { role: e.target.value })} className="input h-8 w-auto px-2 py-0 text-xs"><option>CUSTOMER</option><option>STAFF</option><option>ADMIN</option></select>
              </td>
              <td className={td}>
                <button disabled={u.id === meId} onClick={() => patch(u.id, { isActive: !u.isActive })} className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${u.isActive ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>{u.isActive ? "Active" : "Disabled"}</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
