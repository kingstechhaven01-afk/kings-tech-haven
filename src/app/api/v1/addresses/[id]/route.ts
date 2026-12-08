import { db } from "@/lib/db";
import { ApiError, body, ok, route } from "@/lib/api";
import { addressSchema } from "@/lib/validation";

async function own(id: string, userId: string) {
  const a = await db.address.findFirst({ where: { id, userId } });
  if (!a) throw new ApiError(404, "Address not found");
  return a;
}

export const PATCH = route<{ id: string }>(
  async (req, { params, user }) => {
    await own(params.id, user!.id);
    const input = await body(req, addressSchema);
    if (input.isDefault) await db.address.updateMany({ where: { userId: user!.id }, data: { isDefault: false } });
    return ok(await db.address.update({ where: { id: params.id }, data: input }));
  },
  { auth: "user" },
);

export const DELETE = route<{ id: string }>(
  async (_req, { params, user }) => {
    await own(params.id, user!.id);
    await db.address.delete({ where: { id: params.id } });
    return ok(null);
  },
  { auth: "user" },
);
