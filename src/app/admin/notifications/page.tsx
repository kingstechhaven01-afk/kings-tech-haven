import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { audienceWhere } from "@/lib/push";
import { AdminTitle } from "@/components/admin/ui";
import { PushComposer } from "./PushComposer";

export const metadata = { title: "App & notifications" };
export const dynamic = "force-dynamic";

export default async function NotificationsAdmin() {
  const user = await getCurrentUser();
  const [total, customers, staff, android, ios, installed, history] = await Promise.all([
    db.pushSubscription.count(),
    db.pushSubscription.count({ where: audienceWhere("CUSTOMERS") }),
    db.pushSubscription.count({ where: audienceWhere("STAFF") }),
    db.pushSubscription.count({ where: { platform: "ANDROID" } }),
    db.pushSubscription.count({ where: { platform: "IOS" } }),
    db.pushSubscription.count({ where: { installed: true } }),
    db.pushBroadcast.findMany({ orderBy: { createdAt: "desc" }, take: 30 }),
  ]);
  return (
    <>
      <AdminTitle title="App & notifications" subtitle="Send free notifications to every phone that turned them on. Order updates, price drops and birthday wishes go out automatically." />
      <PushComposer
        isAdmin={user?.role === "ADMIN"}
        counts={{ total, customers, staff, android, ios, installed }}
        history={history.map((h) => ({ id: h.id, title: h.title, body: h.body, url: h.url, audience: h.audience, sent: h.sent, failed: h.failed, sentBy: h.sentBy, createdAt: h.createdAt.toISOString() }))}
      />
    </>
  );
}
