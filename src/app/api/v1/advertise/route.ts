import { z } from "zod";
import { db } from "@/lib/db";
import { body, clientIp, ok, rateLimit, route } from "@/lib/api";
import { notifyOwner } from "@/lib/notify";
import { SITE } from "@/lib/site";

/** "Advertise with us" enquiry. Saved with the other messages (Admin → Messages) and sent to the owner's phone. */
export const POST = route(async (req) => {
  rateLimit(`advertise:${clientIp(req)}`, 5, 30 * 60_000);
  const input = await body(req, z.object({
    name: z.string().trim().min(2, "Enter your name").max(100),
    company: z.string().trim().min(2, "Enter your company or brand").max(120),
    email: z.string().trim().email("Enter a valid email address"),
    phone: z.string().trim().min(7, "Enter a phone number").max(20),
    interest: z.string().trim().max(120).optional(),
    message: z.string().trim().max(3000).optional(),
  }));
  const msg = await db.contactMessage.create({
    data: { name: input.name, email: input.email, phone: input.phone, subject: `Advertising enquiry: ${input.company}`, message: [`Company/brand: ${input.company}`, input.interest ? `Interested in: ${input.interest}` : null, "", input.message || "(no message)"].filter((l) => l !== null).join("\n") },
  });
  notifyOwner({ title: `Advertiser enquiry: ${input.company}`, body: `${input.name} · ${input.phone}\n${input.interest ?? ""}\n\n${input.message ?? ""}`.trim(), click: `${SITE.url}/admin/messages`, whatsapp: input.phone, tags: "loudspeaker" }).catch(() => {});
  return ok({ id: msg.id }, 201);
});
