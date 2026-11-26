BERIKASH MARKET — MVP 1.0 PREVIEW

WHAT IS INCLUDED
- Responsive marketplace interface for mobile and desktop
- Sample product listings and category filters
- Search products
- Add-to-cart demo
- Create a product listing (stored in this browser)
- Auction cards with simulated bid buttons
- Installable PWA foundation / service worker

RUN LOCALLY ON WINDOWS
1. Extract this ZIP file.
2. Open the BerikashMarket_MVP folder.
3. For the simplest preview, double-click index.html.
4. For PWA/service-worker testing, use a local server:
   - Install Python 3 if needed.
   - Open Command Prompt in this folder.
   - Run: py -m http.server 8000
   - Open http://localhost:8000 in Chrome or Edge.

IMPORTANT LIMITATIONS
This is a front-end MVP prototype. Data is stored only in the current browser.
There is no real account system, shared database, seller verification, live auction
server, checkout, payment gateway, shipping integration, or production security.
The auction bid buttons are simulations and do not create binding bids.
Do not collect real customer information or accept real payments with this prototype.

NEXT PRODUCTION STEPS
1. Create secure backend and shared database.
2. Add verified user accounts and seller profiles.
3. Implement server-authoritative auctions, bid history, anti-sniping rules,
   dispute handling and audit logs.
4. Integrate a licensed payment provider in each supported country.
5. Define and disclose commission rates, refunds, taxes and seller terms.
6. Add moderation, reporting, privacy controls and security testing.
7. Package Android app and deploy the website.


MVP 1.1 AUTH UI ADDITION
- Sign in / Register dialog
- Email + password form preview
- Phone number OTP request form preview
- Buyer / Seller role selection
IMPORTANT: Both flows are UI demonstrations only. No accounts are created and no SMS/email verification is sent until a secure backend and providers are configured.


MVP 1.2 MULTI-LANGUAGE UI
- Language selector: English, Amharic, Afaan Oromo.
- Main navigation, hero, categories, listing form and sign-in dialog labels translated.
- Language preference is saved in this browser.
- Some demo product content and dynamic messages may remain in English; this is a first translation pass.


MVP 1.3 BACKEND STARTER
See supabase_setup.md and supabase_schema.sql for the database setup foundation. Backend is not live-connected yet.


MVP 1.4 SUPABASE EMAIL AUTH
- Run supabase_auth_setup.sql once in Supabase SQL Editor after the original schema.
- Check supabase-config.js contains your project URL and publishable key.
- Start a local server: py -m http.server 8000
- Open http://localhost:8000 (not file://) to test email registration/login.
- Email confirmation must be completed if enabled in Supabase.
- Phone OTP, shared product listings, live auctions, checkout and payments remain unimplemented.


AUTHENTICATION NOTES (v1.5)
- Email/password registration and sign-in use the Supabase project configured in supabase-config.js.
- Email confirmation may be required; after registration, check the inbox and spam folder.
- Phone OTP is still a demo and requires an SMS provider configured in Supabase.
- For real Supabase authentication, publish this folder on an HTTPS website (for example, a static hosting service). Opening index.html directly from a file manager (file://) is not a reliable way to test sign-up/sign-in.
- Never put a Supabase service_role key in supabase-config.js. Use only the publishable/anon public key.
- Products, cart, and demo auction bids are still browser-local/demo features; this ZIP does not yet implement shared product storage, real bidding, payments, or production checkout.


VERSION 1.6 - SUPABASE PRODUCTS
- The marketplace now loads active product listings from the Supabase products table.
- Publishing a listing requires a signed-in user and inserts the authenticated user's ID as seller_id.
- Product listings are stored in Supabase, not only in this browser.
- Product image upload, checkout/payment, real auctions/bids, and SMS OTP are not implemented yet.
- The current products INSERT policy checks seller_id = auth.uid(); it does not yet enforce profiles.role = 'seller'.
- Keep supabase-config.js limited to the public publishable/anon key. Never add a service_role or secret key.
