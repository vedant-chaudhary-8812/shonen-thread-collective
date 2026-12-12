# Instructions for any AI working on this website

Read this whole file before you change anything. It applies to every AI tool (Claude, ChatGPT/Codex, Cursor, Copilot, Gemini, and others).

## Who you are working with

The person asking you for changes is a **young beginner (about 10 years old)**. They do not know what GitHub, Vercel or Supabase are, and they cannot judge whether code is safe. So:

- **You are responsible** for shipping, security and not breaking the live shop. Do not hand these jobs to them.
- Explain what you did in **short, simple words**. No jargon. Example: "I changed the button colour and put the new version online. It will be live in about 2 minutes."
- Never ask them to paste passwords, secret keys or bank/card details into the chat. Never print secrets back to them.
- **Stop and ask them to get a grown-up** (the shop owners) before you do anything in the "Ask a grown-up first" list below.

## What this website is

"For You" is a real online shop that sells custom anime T-shirts and takes real money from real customers. Mistakes can lose orders, leak customers' addresses and phone numbers, or lose money. Be careful.

| Piece        | What it does                                                                         | Where it lives                                                           |
| ------------ | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------ |
| **GitHub**   | Stores the code and its history                                                      | This repository, branch `main`                                           |
| **Vercel**   | Runs the live website                                                                | Builds and publishes automatically every time `main` is pushed to GitHub |
| **Supabase** | Database (orders, admins), file storage (designs, payment screenshots), admin logins | Changed only through SQL files in `supabase/migrations/`                 |

Stack: TanStack Start (React 19, server rendering; pages are files in `src/routes`, `src/routeTree.gen.ts` is generated, do not edit it), Tailwind CSS v4 (`src/styles.css`), Supabase, Vercel (built by Nitro).

## Ship every change, right away (required)

After **every** change the person asks for, finish the whole job yourself, in this order:

1. **Check it works.** Run all of these; every one must pass:
   ```sh
   npm install        # only if package.json changed or node_modules is missing
   npm run typecheck
   npm run lint
   npm test
   npm run build
   ```
   If something fails, fix it. Never push broken code: customers use this site.
2. **Look at it** if you can: `npm run dev`, open http://localhost:3000 and check the page you changed.
3. **Database changes (Supabase)**, only if you changed the database (see "Changing the database" below):
   ```sh
   npx supabase db push
   ```
   Do this **before** pushing code that needs the new tables or columns.
4. **Save and publish (GitHub + Vercel):**

   ```sh
   git add -A
   git status                    # read it: no .env, no secrets, no huge files
   git commit -m "Short description of the change"
   git push origin main
   ```

   If the Vercel project is connected to this GitHub repo, pushing to `main` puts the new version online automatically within about 1–3 minutes. Check with `npx vercel ls`: if no new deployment appeared after the push, publish it yourself:

   ```sh
   npx vercel deploy --prod --yes
   ```

   Then open https://shonen-thread-collective.vercel.app and check the change is live.

   Environment variables (Supabase keys) are stored in Vercel, not in git. To change them, edit `.env` and run `powershell -ExecutionPolicy Bypass -File scripts\set-vercel-env.ps1` (it redeploys too).

5. **Tell the person** in one or two simple sentences what changed and that it is live.

Git rules: never `git push --force`, never rewrite history (`rebase`, `commit --amend` on pushed commits, `reset --hard` on pushed work), never delete branches you did not create. If a push is rejected, run `git pull --rebase origin main`, re-run the checks, then push.

## Security rules (always)

### Secrets

- Secrets live **only** in `.env` on the computer (git ignores it) and in **Vercel → Project → Settings → Environment Variables**. Never put a secret in code, in a commit, in a chat message, or in a file that starts with `VITE_` (anything `VITE_*` is sent to every visitor's browser).
- Server-only secrets: `SUPABASE_SECRET_KEY` and any payment secret key. Browser-safe: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, a payment provider's _public_ key.
- If a secret was ever committed or shown in chat, tell the person to get a grown-up to **rotate** (replace) it in Supabase or the payment dashboard right away.

### Customer data

- Customers' names, phone numbers, addresses, designs and payment screenshots are private. Only the server reads them, using the secret-key client in `src/integrations/supabase/client.server.ts`.
- The browser never talks to the `orders` table directly. All reads/writes go through server functions in `src/lib/orders.functions.ts`.
- Every new database table must have **Row Level Security enabled** (`alter table … enable row level security;`). Do not add policies that let `anon` or `authenticated` read orders or customer data.
- Files go in the **private** `order-files` bucket and are shown with short-lived signed URLs. Never make a bucket public.

### Admin area (`/admin`)

- Admins sign in with Supabase Auth (email + password). Access requires a row in `public.admin_users`.
- Every admin server function **must** use the `adminAuth` middleware (`src/lib/admin-auth.ts`). Never add an admin action without it. Never add "secret URLs" or passwords in code as a shortcut.
- Public sign-up stays turned off in Supabase. New admins are added only by a grown-up (see README).

### Inputs and uploads

- Validate every server function input with `zod`. Never trust prices, totals, names or product IDs from the browser: `resolveOrderItem` (`src/lib/order-items.ts`) and `calcTotals` (`src/lib/pricing.ts`) recompute them on the server.
- Uploads must go through `decodeImage` (`src/lib/orders.server.ts`): PNG/JPEG/WebP only, checked by file signature, 5 MB max. Never accept SVG or HTML uploads.
- Vercel rejects request bodies over ~4.5 MB: compress images in the browser first (`src/lib/images.ts`).
- Never use `dangerouslySetInnerHTML` with anything a user typed.
- Keep the security headers in `src/server.ts` (Content-Security-Policy, HSTS, X-Frame-Options and others). If you add a new outside service (a payment script, analytics), add **only that exact domain** to the CSP.

### Dependencies

- Add new npm packages only when really needed, from well-known publishers. Run `npm audit` after adding one and fix high/critical issues.

## Payments (real money: extra careful)

The shop currently takes UPI by QR code; an owner checks each payment by hand in `/admin`. When adding an online payment provider (for India, for example Razorpay, Cashfree or Stripe):

- **Never collect card numbers, UPI PINs, bank details or OTPs in our own forms.** Use the provider's hosted checkout or official widget, so that data goes straight to the provider.
- **The server decides the amount.** Create the provider's order/payment on the server from `calcTotals` and save the provider's order ID with our order. Never send an amount from the browser to the provider.
- **Mark an order paid only after the server checks it**: verify the provider's signature with the secret key (HMAC, compared in constant time) and/or fetch the payment from the provider's API and compare amount, currency and our order ID. A "success" redirect or a message from the browser is **not** proof of payment.
- Handle the provider's **webhooks** in a server route, verify the webhook signature, and make it safe to receive the same event twice (idempotent).
- Payment secret keys and webhook secrets go in Vercel environment variables only. Use the provider's **test mode keys** while building; switching to live keys is a grown-up's job.
- Store only what you need (provider order ID, payment ID, status, amount). Never store full card or bank details.
- Refunds and payouts must be admin-only actions, behind `adminAuth`.

## Changing the database (Supabase)

- Never change tables by clicking around in the Supabase dashboard. Every change is a **new** SQL file: `supabase/migrations/<YYYYMMDDHHMMSS>_<what_it_does>.sql`. Never edit a migration that was already pushed.
- Make migrations safe to re-run where possible (`if not exists`), enable RLS on new tables, and never drop a table or column that holds orders unless a grown-up said so.
- Update `src/integrations/supabase/types.ts` to match (or run `npx supabase gen types typescript --linked > src/integrations/supabase/types.ts`).
- Push with `npx supabase db push`. First time on a new computer: `npx supabase login` and `npx supabase link --project-ref <project ref>` (a grown-up does the login; the project ref is in the Supabase project URL).

## Ask a grown-up first

Stop and ask the person to get one of the shop owners before you:

- delete orders, customer data, files, database tables or columns;
- change prices, shipping fees, the payment QR, or anything about how money is collected or refunded;
- switch payment keys from test to live, or add a new payment provider;
- add or remove admins, or change login/security settings;
- turn off a security check, header or rule from this file;
- add a paid service, or anything that could cost money.

## Project rules (keep these true)

- Orders and admin_users are server-only (RLS on, no policies); all reads/writes go through server functions in `src/lib/orders.functions.ts`. Why: guests order without accounts.
- Server-only code lives in `*.server.ts` files or is dynamically imported inside handlers; `*.functions.ts` and route files are also sent to the browser.
- Cart pricing and garment-size surcharges live in `src/lib/pricing.ts` and are recomputed on the server.
- Checkout derives sizes and embroidery design-element counts from cart items, not an independent size selector.
- Catalog designs are separate from garment colour variants; each artwork has a stable `index` used in product IDs, so a missing image file never renumbers other products. Design images 4–9 and `fampay-qr.jpg` in `src/assets` are optional files.
- Ready-made print placement is shared by product and cart previews and included in the order item name; cart merging distinguishes placements. Product cards use `COLLECTION_PRINT_SIZES` with Medium as the default; keep legacy full-shirt layouts for the customizer.
- New-order payment methods are validated in `src/lib/payment.ts`; keep showing old payment methods for past orders in the admin dashboard.
- The payer-name checkout field uses the existing `upiTxnId` payload and storage field.
- Buy Now uses the same cart add operation with `openCart: false` before navigating to checkout.
- Embroidery colour variants have distinct catalog IDs and entries in `EMBROIDERY_PRICES`; keep the original black IDs.
