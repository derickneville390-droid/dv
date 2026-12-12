# Dark Vault

A no-account e-commerce store. Shoppers build a cart and tap **Get Product**, which opens Telegram or WhatsApp with the order pre-filled. Built with Next.js (App Router), TypeScript, Tailwind CSS and Supabase.

## 1. Environment setup

Copy `.env.example` to `.env.local` and fill in all four values:

| Variable | Where to find it |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project Settings → API → `anon` key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API → `service_role` key (**secret**, server only) |
| `ADMIN_SESSION_SECRET` | Any long random string, e.g. `openssl rand -hex 32` |

The database schema, RPC functions, RLS policies and storage buckets (`category-icons`, `product-images`, `branding`) must already exist in Supabase.

## 2. Run locally

```bash
npm install
npm run dev
```

- Store: http://localhost:3000
- Admin: http://localhost:3000/admin (default password `changeme` — change it right away under **Settings → Change password**)

In the admin, add a category and some products (mark a few as **Trending** — the home view shows trending products), then set your Telegram / WhatsApp link under **Settings**.

Link formats: Telegram `https://t.me/yourusername`, WhatsApp `https://wa.me/<number>` (digits only, with country code).

## 3. Deploy to Vercel

1. Push this repo to GitHub.
2. In Vercel, **Add New → Project** and import the repo.
3. Under **Environment Variables**, add the four variables above.
4. Deploy.

## Notes

- Next.js 16 renamed `middleware.ts` to `proxy.ts`. `src/proxy.ts` protects `/admin` (redirects to `/admin/login`) and `/api/admin/*` (returns 401), except the login routes.
- The service role key is only used in `src/lib/supabase-admin.ts`, which is imported by API routes only.
- The Visitors tab reads whatever the `visitors` and `order_clicks` tables return. It looks for columns named `first_seen`, `last_seen`, `visit_count`, `device` and `items`, `total`, `channel`, `created_at`.
