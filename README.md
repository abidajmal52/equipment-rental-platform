# ধার — Equipment rental, with confidence

A UI-first, mobile-responsive marketplace prototype for renting physical equipment from local owners in Bangladesh. It includes a customer marketplace, an operations dashboard, seeded demo data, and a persisted role switcher.

## Run in GitHub Codespaces

Requires Node.js 20.9 or newer. No Docker or external database is needed.

```bash
npm install
npm run dev
```

The development server listens on `0.0.0.0:3000` for Codespaces port forwarding. Use the **Demo** role switcher to switch between Guest, Renter: Rafi, Owner: Karim, and Admin. The selection and demo bookings persist in browser local storage. Requesting a rental adds a pending booking request; it does not initiate payment.

## Routes

| Experience | Routes |
| --- | --- |
| Customer marketplace | `/`, `/explore`, `/bookings`, `/list-item`, `/profile`, `/notifications`, `/verification`, `/settings`, `/help` |
| Admin operations | `/admin`, `/admin/work-list`, `/admin/identity-verification`, `/admin/listing-reviews`, `/admin/bookings`, `/admin/payments`, `/admin/handover-return`, `/admin/users`, `/admin/notifications`, `/admin/audit-activity` |

## Scripts

- `npm run dev` — start the local development server
- `npm run lint` — run ESLint
- `npm run build` — create a production build
- `npm start` — serve the production build

See [docs/Q1_SCREEN_MAP.md](./docs/Q1_SCREEN_MAP.md) for the screen/component traceability map and known requirements-code coverage.
