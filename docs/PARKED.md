# Things only the owner can do

The app works today with sample data stored in the browser. These steps connect it to real services.

1. **Create a free Supabase project** and run `supabase/schema.sql` in its SQL editor.
   Then replace the four functions in `src/orderStore.js` with calls to the tables and the two `customer_*` functions.
   The signed-in owner also needs real Supabase sign-in instead of the demo login.
2. **Shopify:** create a custom app with `read_orders` and `write_orders`. Deploy `supabase/functions/shopify-writeback`
   and add the secrets `SHOPIFY_STORE` and `SHOPIFY_ADMIN_TOKEN`. Move the orders fetch out of the browser into a function
   too, because Shopify blocks direct browser calls and the token should not sit in the browser.
3. **Customer emails:** create a free Resend account, verify a sender, deploy `supabase/functions/send-status-email`,
   add `RESEND_API_KEY`, `FROM_EMAIL`, `SITE_URL`. Decide which status changes should send an email.
4. **Pricing and plans:** decide the tiers and limits before the product page shows any price.
5. **Real testimonials:** the product page has none on purpose. Add real ones, with permission, when you have them.
6. **Legal pages and a domain** if you want a public launch.
