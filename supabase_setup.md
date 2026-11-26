# Berikash Market 1.3 — Backend starter

This package adds a database design starter for Supabase. It does **not** connect the website to a live backend yet.

## Setup
1. Create a Supabase project.
2. Open **SQL Editor** and run `supabase_schema.sql`.
3. In Authentication settings, enable the sign-in methods you intend to support:
   - Email/password
   - Phone OTP (requires an SMS provider configured in Supabase)
4. Set allowed website redirect URLs in Supabase Auth.
5. Create a private storage bucket for product images and add reviewed storage policies.
6. Keep the project URL and anon/publishable key in a frontend configuration file only after you are ready to connect. Never put the `service_role` secret in the browser.
7. Build server-side functions for auction bids, order creation, payment confirmation, commissions and admin moderation.

## Important security notes
- The current UI's sign-in forms are still demonstration forms. No real user is authenticated by this package.
- Do not trust a browser-submitted bid, order total, seller role, payment status or commission calculation.
- Auction bidding needs an atomic server-side operation (transaction/row lock) to prevent two simultaneous bids from both winning.
- Payment provider webhooks must be verified on the server before marking an order paid.
- Admin role assignment must be controlled by a trusted operator, never by public signup.
- Decide country-by-country supported payment providers, currencies, taxes, refunds and consumer rules before launch.

## Current MVP status
- Frontend demo: available
- Language selector: English, Amharic, Afaan Oromo (first-pass UI translation)
- Database schema starter: included
- Live authentication: not connected
- Shared product database: not connected
- Real-time auctions: not connected
- Payments and commission settlement: not connected


## Berikash Market 1.4 — connect email authentication
1. In Supabase SQL Editor, run `supabase_auth_setup.sql` after the original schema.
2. Confirm Authentication → Providers → Email is enabled. Keep email confirmation enabled for production.
3. In Authentication → URL Configuration, add your website URL to Site URL and Redirect URLs. For local testing add `http://localhost:8000/**`.
4. Open `supabase-config.js` and verify the project URL and publishable key. Never use a service_role/secret key in the browser.
5. Run the site using `py -m http.server 8000` from this folder, then open `http://localhost:8000`. Do not test authentication by opening index.html directly as a file.

The registration form stores a requested seller choice as signup metadata, but the profile is created with the safe `buyer` role. Seller approval must be implemented through a trusted admin process. Product listings, cart, auctions, bids, orders, payments, OTP and image storage are not yet connected.
