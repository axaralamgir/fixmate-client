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
