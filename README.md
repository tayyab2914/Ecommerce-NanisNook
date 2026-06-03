# E-Commerce Admin Panel

Admin panel for an e-commerce platform, built with **Next.js 16 (App Router)**,
**React 19**, **TypeScript**, **Tailwind CSS v4**, **Prisma** on **Supabase Postgres**,
**Supabase Storage** for images, and a **custom JWT** auth layer.

This is the first phase. The full-system database schema is already in place; the
**Products** module is implemented end-to-end as a vertical slice. The remaining modules
(Categories, Orders, Customers, Inventory, Discounts) follow the same pattern.

## Tech & architecture

- **Auth**: custom JWT (`jose`) + `bcryptjs`, admin users in Prisma `AdminUser`, httpOnly
  cookies, route protection in `proxy.ts` (Next 16's renamed middleware), with defense-in-depth
  `getCurrentAdmin()` checks in the dashboard layout and every server action. Role-based access
  (`SUPER_ADMIN` / `ADMIN` / `STAFF`).
- **Data**: Prisma 6 (`prisma-client-js` generator) against Supabase Postgres. Pooled
  `DATABASE_URL` at runtime, direct `DIRECT_URL` for migrations.
- **Storage**: server-side uploads via the Supabase service-role client to a `product-images` bucket.
- **UI**: hand-built Tailwind primitives in `components/ui/`, app shell in `components/layout/`.
- **Mutations**: Next.js Server Actions (`app/(dashboard)/products/actions.ts`).

## Prerequisites

- Node.js 20.12+ (24 recommended — the Prisma config uses `process.loadEnvFile`)
- A Supabase project

## Setup

### 1. Install dependencies

```powershell
npm install
```

### 2. Create a Supabase project and collect credentials

In the [Supabase dashboard](https://supabase.com/dashboard):

- **Database → Connect → ORMs / Connection string**: copy both connection strings.
  - **Pooled** (Transaction pooler, port `6543`) → `DATABASE_URL`
  - **Direct** (port `5432`) → `DIRECT_URL`
- **Project Settings → API**: copy the **Project URL** → `SUPABASE_URL`, and the
  **`service_role` secret** → `SUPABASE_SERVICE_ROLE_KEY` (server-only — never expose this).
- **Storage → New bucket**: create a bucket named **`product-images`** and make it **public**.

### 3. Configure environment variables

Edit `.env.local` (already created from `.env.example`) and fill in the values above.
`AUTH_SECRET` is pre-generated for local dev — generate a fresh one for production:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Set `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` to the first admin login you want.

> Note: both the Next.js app and the Prisma CLI read `.env.local` (the Prisma CLI is wired to
> it via `prisma.config.ts`).

### 4. Run the database migration

```powershell
npm run db:migrate
```

This creates all tables on Supabase using `DIRECT_URL`.

### 5. Seed the first admin user

```powershell
npm run db:seed
```

### 6. Start the app

```powershell
npm run dev
```

Open http://localhost:3000 — you'll be redirected to `/login`. Sign in with your
`SEED_ADMIN_*` credentials.

## Useful scripts

| Command              | Description                       |
| -------------------- | --------------------------------- |
| `npm run dev`        | Start the dev server (Turbopack)  |
| `npm run build`      | Production build                  |
| `npm run start`      | Run the production build          |
| `npm run lint`       | ESLint                            |
| `npm run db:migrate` | Create/apply a dev migration      |
| `npm run db:deploy`  | Apply migrations (CI/prod)        |
| `npm run db:seed`    | Seed the first admin              |
| `npm run db:studio`  | Open Prisma Studio                |

## Project structure

```
app/
  (auth)/login/         Login page
  (dashboard)/          Protected admin area (sidebar + topbar shell)
    dashboard/          Overview with stat cards
    products/           Products module (list / new / [id]/edit + actions.ts)
    categories|orders|customers|inventory|discounts/   Placeholder pages
  actions/auth.ts       login / logout server actions
proxy.ts                Route protection (Node runtime)
prisma/                 schema.prisma + seed.ts
prisma.config.ts        Prisma CLI config (loads .env.local)
lib/
  prisma.ts             PrismaClient singleton
  supabase.ts           Service-role storage client
  auth/                 password, jwt, session, rbac, roles, constants
  data/products.ts      Product queries
  storage/              Supabase upload helpers
  validation/           Zod schemas
  utils/                cn, money, pagination, slug
components/
  ui/                   Hand-built primitives
  layout/               Sidebar, Topbar, nav
  products/             Product form, table bits, image manager
```

## Building the next module

To add a module (e.g. Categories), replicate the Products pattern:

1. Add query functions in `lib/data/<module>.ts`.
2. Add a Zod schema in `lib/validation/<module>.ts`.
3. Add server actions in `app/(dashboard)/<module>/actions.ts` (auth-check → validate → Prisma → `revalidatePath`).
4. Build the list/new/edit pages and reuse the UI primitives.
