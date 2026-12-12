import { z } from "zod";
import { body, ok, route } from "@/lib/api";
import { deleteReview, moderateReview, REVIEW_STATUSES } from "@/lib/services/reviews";

/** Approve / reject a review, or reply to it. `isVisible` is still accepted for older clients. */
export const PATCH = route<{ id: string }>(async (req, { params }) => {
  const input = await body(req, z.object({ status: z.enum(REVIEW_STATUSES).optional(), isVisible: z.boolean().optional(), adminReply: z.string().max(1000).nullable().optional() }));
  const status = input.status ?? (input.isVisible === undefined ? undefined : input.isVisible ? "APPROVED" : "REJECTED");
  return ok(await moderateReview(params.id, { status, adminReply: input.adminReply }));
}, { auth: "staff" });

export const DELETE = route<{ id: string }>(async (_req, { params }) => {
  await deleteReview(params.id);
  return ok({ deleted: true });
}, { auth: "staff" });
