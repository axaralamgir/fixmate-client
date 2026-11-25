# FixMate client

Next.js App Router frontend for the FixMate repair marketplace. This repo uses
JavaScript only, Tailwind CSS and shadcn/ui primitives on Base UI.

## Getting started

```bash
npm install
# copy .env.example to .env.local and fill in MongoDB, auth and API values
npm run dev
```

- App: http://localhost:3000
- Express API: `NEXT_PUBLIC_API_URL` (default `http://localhost:5000/api`)
- Admin seed: `npm run seed:admin`

## Phase 5 role tools

### Technician

- `/dashboard/technician/services` — list owned services with counts, edit,
  delete confirmation and an availability toggle.
- `/dashboard/technician/services/new` — add a service with validated fields.
  The file input uploads through Express to ImgBB; technician name and email
  are read from the authenticated session and cannot be edited.
- `/dashboard/technician/services/[id]/edit` — prefilled edit form. Saving any
  listing change returns it to `pending` approval.

### Admin

- `/dashboard/admin/services` — review all services with pending-first order
  and `pending` / `approved` / `rejected` / `all` filters. Approve or reject a
  listing from the card actions.

All management data comes from protected Express endpoints using the Better
Auth JWT from `/api/auth/token`. Page-level `requireRole` checks keep the wrong
role out of the UI; Express independently checks the token, role and ownership.

## Phase 6 booking tools

### Customer

- `/services/[id]/request` — customer-only request form. Name and email are
  read-only from the authenticated session; phone, address, preferred date and
  problem description are validated locally and again by Express. The service
  and technician summary is snapshotted at submission time.
- `/dashboard/customer/bookings` — server-rendered list of only the signed-in
  customer's bookings with status, payment status, saved service details and a
  cancel action for `requested` bookings only. Cancellation uses a confirmation
  dialog and Sonner feedback.
- Logged-out visitors are sent to `/sign-in?redirectTo=...`; only same-site
  paths are accepted, so external or protocol-relative targets are discarded.
  Users of another role are redirected to their own dashboard before the form
  renders.
- Express rejects duplicate active requests for the same service with a 409
  response; the form displays that server message alongside field errors.

## Phase 7 role dashboards

### Shared shell

- The dashboard layout renders a role-generated sidebar with a desktop
  icon-only collapse and a mobile Sheet menu. The top bar shows the Home link,
  avatar, name and role label.
- `StatCard`, `DataCollection` and shared booking/payment/approval badges keep
  every role's overview and list pages consistent on desktop and mobile.
- `/dashboard/profile` is available to all roles. Name, phone, area, bio and
  photo are editable; email and role stay read-only. Profile photos use the same
  server-side ImgBB upload route as service images, and a successful save
  refreshes the Better Auth session and page data.

### Role tools

- Customer: `/dashboard/customer` shows server-read request totals; bookings,
  payment history and `/payment/[bookingId]` stay scoped to the signed-in
  customer. `Pay Now` appears only for `completed` + `unpaid` bookings and opens
  server-created Stripe Checkout.
- Technician: `/dashboard/technician` totals owned services and pending
  requests. `/dashboard/technician/requests` lists only assigned bookings with
  status filters and the valid actions for each status (Phase 8).
- Admin: `/dashboard/admin` totals users, technicians, pending services and
  revenue. `/dashboard/admin/users` changes roles with a confirmation dialog
  and locks the signed-in admin's own row. Service approval,
  `/dashboard/admin/bookings` and `/dashboard/admin/transactions` remain
  server-authorized.

All dashboard reads and writes go through protected Express endpoints using the
Better Auth JWT. The server re-checks role and ownership even when a request is
tampered with; page-level guards only shape the UI.

## Phase 8 job status management

- `/dashboard/technician/requests` renders only the actions allowed by the
  current status: Accept/Reject for `requested`, Start job for `accepted` and
  Complete for `in-progress`. Terminal bookings have no action controls.
- Every action calls a dedicated `PATCH /bookings/technician/:id/...` endpoint;
  the client never sends a chosen status. Reject uses a confirmation dialog.
- Complete opens a dialog that requires a final amount greater than zero before
  calling the server. The saved `finalAmount` replaces the original estimate in
  customer, technician, admin and checkout amount displays.
- Customer cancellation remains limited to `requested`, and `Pay Now` remains
  limited to `completed` + `unpaid`. Payment status never changes in Phase 8.
- `DataCollection` action cells are desktop-only and render once in each mobile
  card footer, so the same booking is not actionable twice in one layout.

## Phase 9 Stripe checkout

- `/payment/[bookingId]` is a customer-only confirmation page. It shows the
  server-read `finalAmount` and renders the checkout button only when the job is
  `completed` and still `unpaid`; already-paid or unfinished jobs show a status
  message instead.
- `CheckoutButton` calls `POST /api/payments/checkout` with only the booking ID,
  then redirects to the URL returned by Stripe. Card details never enter the
  Next.js app. Amount, currency, customer identity and metadata are all assigned
  by Express.
- `/payment/success?session_id=...` calls `GET /api/payments/verify` on mount and
  shows the verified payment or a retryable error. Repeated verification is safe
  because the server records each payment at most once.
- `/payment/cancel?bookingId=...` explains that no charge was made and offers a
  link back to the booking's checkout page.
- Customer payment history and admin transactions now reflect verified Stripe
  payments; no client-supplied payment status is ever written.

Live checkout requires `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` in
`server/.env`; the client needs no Stripe key.

## Phase 10 service discovery challenges

- `/services` sends `category`, `mode`, `q` and `sort` to Express. Search,
  filtering and sorting are performed in MongoDB; the page no longer contains
  client-side `.filter()` calls for service results.
- Sort choices are `Newest first`, `Price: low to high` and `Price: high to low`.
  The form and category chips preserve every active parameter, so the URL
  remains a shareable, reloadable description of the current result set.
- Homepage category cards link to `/services?category=...`, opening a
  server-prefiltered directory.
- Browser verification confirmed that a combined URL loads the expected
  service, changing sort preserves category/mode/search, and reloading the page
  keeps the same URL and form values with no console errors.

## Cache invalidation

Public service pages are cached with the `services` tag. Express calls
`POST /api/revalidate` with `REVALIDATE_SECRET` after approval, rejection, edit,
availability and deletion changes, so hidden listings do not linger in the
public cache. The secret must match `server/.env`.

## Scripts

| Command             | Description                      |
| ------------------- | -------------------------------- |
| `npm run dev`       | Start the Next.js dev server     |
| `npm run build`     | Production build                 |
| `npm run lint`      | ESLint                           |
| `npm run seed:admin`| Create/promote the admin account |
