# For You — Custom Anime T-Shirts

Online shop for anime T-shirts, custom printed and embroidered designs, with UPI checkout and a private admin dashboard.

Built with TanStack Start (React 19, SSR), Tailwind CSS v4, Supabase (Postgres, Storage, Auth) and deployed on Vercel.

## Run locally

Requires Node.js 20+.

```sh
npm install
cp .env.example .env   # then fill in your Supabase values
npm run dev            # http://localhost:3000
```

Other scripts: `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`, `npm start` (runs the built server).

## Supabase setup (one time)

1. Create a project at [supabase.com](https://supabase.com).
2. **SQL Editor → New query**: paste [`supabase/migrations/20261212000000_init.sql`](supabase/migrations/20261212000000_init.sql) and run it. It creates the `orders` and `admin_users` tables (RLS on, server-only) and the private `order-files` storage bucket.
3. **Project Settings → API Keys**: copy the project URL, the publishable key and a secret key into `.env` (see `.env.example`).
4. **Authentication → Sign In / Providers → Email**: turn **off** "Allow new users to sign up". Admin accounts are created by you only.
5. **Authentication → Users → Add user**: create a login (email + strong password) for each admin, then make them an admin in the SQL Editor:

   ```sql
   insert into public.admin_users (user_id)
   select id from auth.users where email = 'owner@example.com'
   on conflict do nothing;
   ```

6. Sign in at `/admin` to see all orders, change their status, download customer designs and replace the UPI QR code.

## Environment variables

| Name                            | Where            | Purpose                                                             |
| ------------------------------- | ---------------- | ------------------------------------------------------------------- |
| `VITE_SUPABASE_URL`             | browser + server | Supabase project URL (admin sign-in)                                |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | browser          | Publishable key (admin sign-in only)                                |
| `SUPABASE_URL`                  | server           | Supabase project URL                                                |
| `SUPABASE_SECRET_KEY`           | server only      | Secret/service-role key — reads and writes orders. Never expose it. |

`VITE_*` values are baked in at build time, so redeploy after changing them.

## Deploy (Vercel)

Import the GitHub repository in Vercel (framework is detected automatically), add the four environment variables above for Production and Preview, and deploy. Nitro produces the Vercel output during `npm run build`.

## Images

Collection designs 4–9 and the bundled UPI QR are optional files in `src/assets`:
`<collection>-design-4.jpg` … `-design-9.jpg` (collections: `naruto`, `dragonball`, `onepiece`, `jjk`, `demonslayer`) and `fampay-qr.jpg`.
A design whose file is missing is simply not listed; add the file and redeploy to show it. The QR can also be uploaded from `/admin`.

## Security notes

- Orders, designs and payment screenshots are only reachable through server functions using the secret key; the browser never talks to the database directly.
- Admin endpoints verify the Supabase session **and** membership in `admin_users` on every call.
- Uploads are limited to real PNG/JPEG/WebP files (checked by file signature) of at most 5 MB, stored in a private bucket and shown through 1-hour signed URLs.
- Cart lines are checked against the catalog on the server; names and prices are never taken from the browser.
- Security headers (CSP, HSTS, frame denial, nosniff, referrer and permissions policies) are added in `src/server.ts`.
