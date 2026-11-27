// Writes an order's status back to Shopify as a tag and a metafield, so Shopify Flow
// and other apps can see it. Keeps the Shopify token on the server, not in the browser.
// Secrets needed: SHOPIFY_STORE (my-shop.myshopify.com), SHOPIFY_ADMIN_TOKEN (scopes: read_orders, write_orders).
Deno.serve(async (req) => {
  const { orderId, status } = await req.json();
  const store = Deno.env.get("SHOPIFY_STORE")!;
  const headers = { "X-Shopify-Access-Token": Deno.env.get("SHOPIFY_ADMIN_TOKEN")!, "Content-Type": "application/json" };
  const base = `https://${store}/admin/api/2024-10`;

  const order = await (await fetch(`${base}/orders/${orderId}.json?fields=id,tags`, { headers })).json();
  const tags = String(order.order?.tags ?? "").split(",").map((t) => t.trim()).filter((t) => t && !t.startsWith("ov-status:"));
  tags.push(`ov-status:${status.toLowerCase().replace(/\s+/g, "-")}`);

  await fetch(`${base}/orders/${orderId}.json`, { method: "PUT", headers, body: JSON.stringify({ order: { id: orderId, tags: tags.join(", ") } }) });
  await fetch(`${base}/orders/${orderId}/metafields.json`, {
    method: "POST", headers,
    body: JSON.stringify({ metafield: { namespace: "ownerview", key: "status", type: "single_line_text_field", value: status } }),
  });
  return new Response(JSON.stringify({ ok: true }), { headers: { "Content-Type": "application/json" } });
});
