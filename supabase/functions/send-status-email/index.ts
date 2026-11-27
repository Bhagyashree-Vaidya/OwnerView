// Sends one email per order when its status changes, from the owner's own address.
// Secrets needed: RESEND_API_KEY, FROM_EMAIL (a sender verified in Resend), SITE_URL (where OwnerView is hosted).
// Nothing is sent until the owner turns this on (see docs/PARKED.md).
Deno.serve(async (req) => {
  const { to, shop, orderId, token, itemSummary, status } = await req.json();
  const link = `${Deno.env.get("SITE_URL")}/#/status/${orderId}?t=${token}`;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${Deno.env.get("RESEND_API_KEY")}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: Deno.env.get("FROM_EMAIL"),
      to,
      subject: `Update on your order ${orderId}`,
      text: `Hi,\n\n${itemSummary}\nStatus: ${status}\n\nSee where it is: ${link}\n\n${shop}`,
    }),
  });
  return new Response(JSON.stringify({ ok: res.ok }), { headers: { "Content-Type": "application/json" } });
});
