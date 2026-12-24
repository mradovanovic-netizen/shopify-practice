import { useEffect } from "react";
import { useLoaderData, useRevalidator } from "react-router";
import { authenticate } from "../shopify.server";
import db from "../db.server";

export const loader = async ({ request }) => {
  const { session } = await authenticate.admin(request);
  const orders = await db.order.findMany({
    where: { shop: session.shop },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return { orders };
};

export default function Orders() {
  const { orders } = useLoaderData();
  const revalidator = useRevalidator();

  // Rereads our own database, not Shopify
  useEffect(() => {
    const timer = setInterval(() => {
      if (revalidator.state === "idle") revalidator.revalidate();
    }, 5000);
    return () => clearInterval(timer);
  }, [revalidator]);

  return (
    <s-page heading="Orders">
      <s-section>
        <table style={{ width: "100%", textAlign: "left" }}>
          <thead>
            <tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th></tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td>{o.number}</td><td>{o.customer}</td><td>{o.total}</td><td>{o.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {orders.length === 0 && <p>No orders yet.</p>}
      </s-section>
    </s-page>
  );
}