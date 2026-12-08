"use client";
import { useRouter } from "next/navigation";
import { api } from "@/lib/client";

export function MessageToggle({ id, handled }: { id: string; handled: boolean }) {
  const router = useRouter();
  return <button onClick={async () => { await api(`/admin/messages/${id}`, { method: "PATCH", json: { isHandled: !handled } }); router.refresh(); }} className={handled ? "btn-ghost btn-sm" : "btn-primary btn-sm"}>{handled ? "Mark as new" : "Mark handled"}</button>;
}
