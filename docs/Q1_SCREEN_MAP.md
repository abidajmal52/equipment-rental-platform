# Q1 Screen Map

This map traces the implemented Q1 starter screens to their routes and components. Keep it current when screens are added or changed.

## Customer marketplace

| Screen | Route | Route component | Shared components |
| --- | --- | --- | --- |
| Home | `/` | `src/app/(customer)/page.tsx` | `CustomerShell`, `ListingCard` |
| Explore rentals | `/explore` | `src/app/(customer)/explore/page.tsx` | `ExploreView`, `ListingCard`; rental requests append pending booking records |
| My bookings | `/bookings` | `src/app/(customer)/bookings/page.tsx` | `BookingsView` |
| List an item | `/list-item` | `src/app/(customer)/list-item/page.tsx` | `CustomerShell` |
| Profile | `/profile` | `src/app/(customer)/profile/page.tsx` | `CustomerShell`, Zustand demo store |
| Notifications | `/notifications` | `src/app/(customer)/notifications/page.tsx` | `CustomerShell` |
| Verification | `/verification` | `src/app/(customer)/verification/page.tsx` | `CustomerShell` |
| Account settings | `/settings` | `src/app/(customer)/settings/page.tsx` | `CustomerShell` |
| Help & support | `/help` | `src/app/(customer)/help/page.tsx` | `CustomerShell` |

## Admin operations

| Screen | Route | Route component | Shared components |
| --- | --- | --- | --- |
| Dashboard | `/admin` | `src/app/admin/page.tsx` | `AdminShell`, `AdminDashboard` |
| Work List | `/admin/work-list` | `src/app/admin/work-list/page.tsx` | `AdminShell`, `AdminTablePage` |
| Identity Verification | `/admin/identity-verification` | `src/app/admin/identity-verification/page.tsx` | `AdminShell`, `AdminTablePage` |
| Listing Reviews | `/admin/listing-reviews` | `src/app/admin/listing-reviews/page.tsx` | `AdminShell`, `AdminTablePage` |
| Bookings | `/admin/bookings` | `src/app/admin/bookings/page.tsx` | `AdminShell`, `AdminTablePage` |
| Payments | `/admin/payments` | `src/app/admin/payments/page.tsx` | `AdminShell`, `AdminTablePage` |
| Handover and Return | `/admin/handover-return` | `src/app/admin/handover-return/page.tsx` | `AdminShell`, `AdminTablePage` |
| User Management | `/admin/users` | `src/app/admin/users/page.tsx` | `AdminShell`, `AdminTablePage` |
| Notifications | `/admin/notifications` | `src/app/admin/notifications/page.tsx` | `AdminShell`, `AdminTablePage` |
| Audit Activity | `/admin/audit-activity` | `src/app/admin/audit-activity/page.tsx` | `AdminShell`, `AdminTablePage` |

## Explicitly supplied requirement codes

The request describes 56 Q1 functionalities and gives the range endpoints `W4.2` and `E4.4`, but does not include the 56-item functionality register. Only the following requirement codes are named in the supplied instructions. The mappings below cover those references without inventing identifiers or claiming a UI starter is a complete workflow implementation.

| Code | Requirement reference | Route and component mapping | Starter coverage |
| --- | --- | --- | --- |
| `W4.2` | SMS for important marketplace steps | `/verification`, demo bar SMS inbox | `SmsFeedback`, `SmsInboxDrawer`, persisted SMS state in `src/lib/store.ts`; Sending, Sent, Failed, resend countdown states |
| `W5.1` | Admin work list | `/admin`, `/admin/work-list` | Dashboard pending/completed summaries and `WorkListView`; search, category filters, task detail and resolve drawers |
| `A2.9` | NID privacy and masking | `/profile`, `/verification`; customer route components | Masked sample NID only; no backend authorization |
| `A3.1` | Handover-day identity reveal | `/admin/bookings`, `/admin/handover-return`; `AdminTablePage` | Admin table scaffolds only; reveal policy is not implemented |
| `A5.1` | Contact details stay private until payment is verified | `/explore`, `/bookings`; `ListingCard`, `BookingsView` | General pickup area only; no contact details shown |
| `C5.4` | Agreement acceptance is append-only | `/admin/audit-activity`; `AdminTablePage` | Read-only audit table scaffold; no agreement mutation flow |
| `D1.4` | One payment per booking; prevent duplicate initiation | `/admin/payments`, `/admin/bookings`; `AdminTablePage` | Payment/booking views only; no payment initiation |
| `E2.5` | Handover cannot skip required checklist items | `/admin/handover-return`; `AdminTablePage` | Handover list scaffold only; checklist flow is not implemented |
| `E3.6` | Example code reference (description not supplied) | No reliable mapping can be made from the supplied description | Awaiting requirement register |
| `E4.4` | Q1 range end (functionality description not supplied) | Shared customer and admin route groups | Route shells only |
| `E5.6` | Custody log entries are append-only | `/admin/handover-return`, `/admin/audit-activity`; `AdminTablePage` | Read-only table scaffold; no custody-log write flow |

### Traceability needed to complete the 56-code map

The canonical 56 functionality identifiers and descriptions were not present in the repository or in the request. Only eight individual feature-code references and two range endpoints were provided. Add the source functionality register here when available; until then, remaining codes and exact feature-to-component mappings are intentionally not fabricated.

## Shared UI and state

| Concern | Location |
| --- | --- |
| Brand, semantic colors, and typography tokens | `src/app/globals.css`, `src/app/layout.tsx` |
| Customer responsive header and bottom navigation | `src/components/customer-shell.tsx` |
| Admin responsive operations navigation | `src/components/admin-shell.tsx` |
| Demo role persistence and seeded bookings | `src/lib/store.ts`, `src/lib/data.ts` |
| Demo rental request action | `src/components/listing-card.tsx`, `src/components/bookings-view.tsx` |
| SMS feedback and simulated inbox | `src/components/sms-feedback.tsx`, `src/components/sms-inbox.tsx` |
| Interactive work list | `src/components/work-list-view.tsx`, `src/lib/store.ts` |
| Currency formatting | `src/lib/format.ts` |
