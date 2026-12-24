import { authenticate } from "../shopify.server";

export const loader = async ({ request }) => {
  // Checks that the request came through Shopify
  await authenticate.public.appProxy(request);
  const shop = new URL(request.url).searchParams.get("shop");

  const tokenRes = await fetch(`https://${shop}/admin/oauth/access_token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: process.env.SHOPIFY_API_KEY,
      client_secret: process.env.SHOPIFY_API_SECRET,
    }),
  });
  if (!tokenRes.ok) return Response.json({ error: "No access" }, { status: 502 });
  const { access_token } = await tokenRes.json();

  const res = await fetch(`https://${shop}/admin/api/2026-10/graphql.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": access_token },
    body: JSON.stringify({
      query: `{ locations(first: 50) { nodes { id name
        address { address1 city zip country phone latitude longitude } } } }`,
    }),
  });
  const { data } = await res.json();

  return Response.json({
    locations: data.locations.nodes.map((l) => ({ id: l.id, name: l.name, ...l.address })),
  });
};