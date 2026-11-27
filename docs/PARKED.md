# Things only the owner can do

The app works with sample data in the browser, and with the database once you sign in with an email account.

## Done
- Supabase project created, tables and customer functions installed from `supabase/schema.sql`.
- App connected: customer links with a private token work against the database. Tested with one order, then removed.

## Still needs you
1. **Create your owner login:** Supabase dashboard, Authentication, Users, Add user. Use your email and a password you choose.
   Then sign in on the OwnerView login page with that email. Orders then save to the database. Until then the demo login (adminov / admin) uses browser storage.
2. **Shopify:** create a custom app with `read_orders` and `write_orders`. Deploy `supabase/functions/shopify-writeback`
   with the secrets `SHOPIFY_STORE` and `SHOPIFY_ADMIN_TOKEN`. The orders fetch should also move into a function, because Shopify blocks direct browser calls.
3. **Customer emails:** create a free Resend account, verify a sender, deploy `supabase/functions/send-status-email`, add `RESEND_API_KEY`, `FROM_EMAIL`, `SITE_URL`. Decide which status changes send an email.
4. **Pricing and plans:** confirm Starter's price and the "10 free" wording on the product page.
5. **Real testimonials, domain and legal pages** before a public launch.
