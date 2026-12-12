import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { body, ok, route } from "@/lib/api";
import { serviceSchema } from "@/lib/validation";

export const PUT = route<{ id: string }>(async (req, { params }) => {
  const input = await body(req, serviceSchema);
  const s = await db.service.update({ where: { id: params.id }, data: input }); // slug kept so shared links keep working
  revalidatePath("/services");
  return ok(s);
}, { auth: "staff" });

/** Old bookings keep the service name; they just lose the link to the deleted service. */
export const DELETE = route<{ id: string }>(async (_req, { params }) => {
  await db.service.delete({ where: { id: params.id } });
  revalidatePath("/services");
  return ok(null);
}, { auth: "staff" });
