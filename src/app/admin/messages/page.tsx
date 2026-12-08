import { db } from "@/lib/db";
import { AdminTitle } from "@/components/admin/ui";
import { formatDate } from "@/lib/format";
import { MessageToggle } from "./MessageToggle";

export const metadata = { title: "Messages" };

export default async function Messages() {
  const [msgs, subs] = await Promise.all([db.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 200 }), db.newsletterSubscriber.count()]);
  return (
    <>
      <AdminTitle title="Messages" subtitle={`Contact form enquiries · ${subs} newsletter subscriber(s)`} />
      <ul className="space-y-3">
        {msgs.map((m) => (
          <li key={m.id} className={`rounded-2xl border bg-white p-5 ${m.isHandled ? "border-line opacity-70" : "border-blue/30"}`}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div><p className="font-semibold text-navy">{m.subject}</p><p className="text-xs text-muted">{m.name} · <a href={`mailto:${m.email}`} className="text-blue">{m.email}</a>{m.phone && <> · <a href={`tel:${m.phone}`} className="text-blue">{m.phone}</a></>} · {formatDate(m.createdAt, true)}</p></div>
              <MessageToggle id={m.id} handled={m.isHandled} />
            </div>
            <p className="mt-3 text-sm whitespace-pre-line">{m.message}</p>
          </li>
        ))}
        {!msgs.length && <li className="rounded-2xl border border-line bg-white p-10 text-center text-muted">No messages yet.</li>}
      </ul>
    </>
  );
}
