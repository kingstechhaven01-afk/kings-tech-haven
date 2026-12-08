import { db } from "@/lib/db";
import { body, ok, route } from "@/lib/api";
import { addressSchema } from "@/lib/validation";

export const GET = route(async (_req, { user }) => ok(await db.address.findMany({ where: { userId: user!.id }, orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }] })), { auth: "user" });

export const POST = route(
  async (req, { user }) => {
    const input = await body(req, addressSchema);
    const count = await db.address.count({ where: { userId: user!.id } });
    const isDefault = input.isDefault || count === 0;
    if (isDefault) await db.address.updateMany({ where: { userId: user!.id }, data: { isDefault: false } });
    return ok(await db.address.create({ data: { ...input, isDefault, userId: user!.id } }), 201);
  },
  { auth: "user" },
);
