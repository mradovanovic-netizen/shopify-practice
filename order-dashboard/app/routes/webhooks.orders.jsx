import { authenticate } from "../shopify.server";
import db from "../db.server";

export const action = async ({ request }) => {
  const { shop, topic, payload } = await authenticate.webhook(request);
  const id = String(payload.id);

  if (topic === "ORDERS_DELETE") {
    await db.order.deleteMany({ where: { id, shop } });
    return new Response();
  }

  const updatedAt = new Date(payload.updated_at);
  const saved = await db.order.findUnique({ where: { id } });
  if (saved && saved.updatedAt > updatedAt) return new Response(); // older event

  const c = payload.customer;
  const data = {
    shop,
    number: payload.name,
    customer: [c?.first_name, c?.last_name].filter(Boolean).join(" ") || "Guest / unknown",
    total: `${payload.current_total_price} ${payload.currency}`,
    status: payload.cancelled_at
      ? "Cancelled"
      : `${payload.financial_status} / ${payload.fulfillment_status ?? "unfulfilled"}`,
    createdAt: new Date(payload.created_at),
    updatedAt,
  };
  await db.order.upsert({ where: { id }, create: { id, ...data }, update: data });
  return new Response();
};