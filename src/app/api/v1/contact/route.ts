import { db } from "@/lib/db";
import { body, clientIp, ok, rateLimit, route } from "@/lib/api";
import { contactSchema } from "@/lib/validation";
import { sendMail } from "@/lib/mailer";

export const POST = route(async (req) => {
  rateLimit(`contact:${clientIp(req)}`, 5, 30 * 60_000);
  const input = await body(req, contactSchema);
  const msg = await db.contactMessage.create({ data: input });
  if (process.env.ADMIN_NOTIFY_EMAIL)
    sendMail({ to: process.env.ADMIN_NOTIFY_EMAIL, subject: `New enquiry: ${input.subject}`, html: `<p>From ${input.name} (${input.email}, ${input.phone ?? "-"})</p><p>${input.message.replace(/</g, "&lt;")}</p>`, replyTo: input.email }).catch(() => {});
  return ok({ id: msg.id }, 201);
});
