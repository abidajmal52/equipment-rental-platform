# GitHub Copilot Agent Instructions — P2P Equipment Rental Marketplace (Q1 V1)

Save this file at `.github/copilot-instructions.md` in your repository root. Copilot Agent Mode automatically reads it on every prompt in GitHub Codespaces.

## 1. Product Identity & Core Principle
- **Product:** Premium Peer-to-Peer Equipment Rental Marketplace for **Bangladesh** (Q1 Version 1).
- **Not E-Commerce:** Users temporarily rent physical equipment from other people and return it in verified condition. Every screen must communicate **trust, ownership, physical condition, transparency, and financial safety**.
- **Core Principle:** Every rental must be safe for both the Owner and the Renter.
- **Two Primary Interfaces:**
  1. **Customer Marketplace** (mobile-first rental app feel; responsive across mobile, tablet, desktop).
  2. **Admin Operations Dashboard** (clean SaaS operations console prioritizing pending tasks).

## 2. Strict Q1 Version 1 Scope & Guardrails
Build **only** the 56 Q1 (Urgent & Important) functionalities (`W4.2` through `E4.4`). Keep `docs/Q1_SCREEN_MAP.md` updated whenever you add or modify a screen.

### Always Enforce
- **Market & Language:** Bangladesh; **Bangla** is the primary interface language with clean English labels where helpful.
- **Currency & Dates:** Format Bangladeshi Taka using South Asian grouping (e.g., `৳ 1,38,500` or `Tk 1,38,500`) and clear dates (`5 January`).
- **Auth & Identity:** Passwordless Bangladesh phone (`+880`) + 6-digit OTP; explicit NID consent; manual admin NID + live selfie review; Verified badge (`Pending` / `Verified` / `Rejected`).
- **Rental Rules:** Pickup-only rentals; maximum rental period of **7 days**; **one common cancellation policy**; mutual phone **Agree** at handover; manual admin refunds/payouts; phone-based dispute handling.

### Never Introduce (Out of Scope for Q1)
- Do **not** build delivery agents or courier logistics (Q2 V5).
- Do **not** build `*16001#` SIM ownership verification (Q2 V2).
- Do **not** build QR-code handover scanning (Q2/Q4).
- Do **not** build an open peer-to-peer chat system (Q3/Q2).
- Do **not** build automated refunds, automated owner payouts, or multi-tier cancellation policies (Q2).
- Do **not** build co-ownership / shared ownership features (Q2/Q4).
- Do **not** pretend a live OCR or Election Commission (EC) NID API is connected—show extracted/entered NID details as awaiting manual admin review.
- Do **not** represent an ordinary payment as "Escrow / Funds on Hold" unless the payment provider state explicitly confirms a held-funds arrangement.

## 3. Visual Design System
Follow these exact tokens across Tailwind config and components:

| Token | Hex | Usage |
| :--- | :--- | :--- |
| Deep Forest Green | `#123B32` | Primary brand, headers, primary CTAs, admin sidebar |
| Premium Emerald | `#16866A` | Verified badges, active highlights, positive accents |
| Soft Mint | `#EAF5EF` | Trust callouts, subtle tinted surfaces, active pills |
| Warm Off-White | `#F8F8F4` | Page canvas background, editorial warmth |
| Charcoal | `#202923` | Primary body text and headings |
| Muted Grey | `#747C77` | Secondary labels, metadata, helper text |
| White | `#FFFFFF` | Cards, modals, elevated surfaces |

- **Semantic Colors:** Amber for pending states, Red for critical errors/refusals, Green for verified/completed states.
- **Typography:** `Hind Siliguri` (primary Bangla) and `Inter` (English) via `next/font/google`. Maintain clear typographic hierarchy and comfortable reading sizes.
- **Aesthetic Rules:** Editorial, calm, trust-oriented (Airbnb trust + modern fintech). Thin borders, subtle shadows, consistent corner radii, generous whitespace, and real-world product photographs.
- **Avoid:** Neon colors, excessive gradients, cartoon illustrations for rental items, oversized rounded cards, and generic AI-generated dashboard clutter.

## 4. Information Architecture
### Customer App (Mobile Bottom Nav + Desktop Top Header)
- **Primary:** `Home (/)`, `Explore Rentals (/explore)`, `My Bookings (/bookings)`, `List an Item (/list-item)`, `Profile (/profile)`
- **Secondary:** `Notifications (/notifications)`, `Verification (/verification)`, `Account Settings (/settings)`, `Help & Support (/help)`

### Admin Dashboard (SaaS Operations Sidebar)
1. `Dashboard (/admin)`
2. `Work List (/admin/work-list)` — oldest pending tasks first
3. `Identity Verification (/admin/identity-verification)`
4. `Listing Reviews (/admin/listing-reviews)`
5. `Bookings (/admin/bookings)`
6. `Payments (/admin/payments)`
7. `Handover and Return (/admin/handover-return)`
8. `User Management (/admin/users)`
9. `Notifications (/admin/notifications)`
10. `Audit Activity (/admin/audit-activity)`

## 5. Privacy, Security & Trust UI Invariants
- **NID Protection (`A2.9`):** Never render unprotected NID images or full NID numbers on public profiles, listings, or owner request views. Show masked NID numbers and enforce an Access Denied state on unauthorized routes.
- **Contact Privacy (`A5.1`):** Show only general area (e.g., `Mirpur, Dhaka`) before confirmed payment. Unlock pickup contact details only after payment is verified as `Paid`.
- **Handover-Day Reveal (`A3.1`):** Show the renter's verified photo and **last 4 digits of NID** to the owner only on handover day for a Paid booking, and hide them again once returned.
- **No-Skip Handover (`E2.5`):** Keep the handover `Agree` button disabled until every checklist item and the "Renter turned on and tested the item" confirmation are complete; every `No` answer requires a photo and note.
- **Immutability (`C5.4`, `E5.6`):** Agreement acceptance records and handover custody log entries are append-only and read-only in the UI (`No edit / No delete`).
- **One Booking, One Payment (`D1.4`):** Always bind payments 1-to-1 to a booking ID and prevent duplicate payment initiation.

## 6. Codespaces Engineering & Verification Rules
- **Environment:** GitHub Codespaces (UI-first Next.js App Router, strict TypeScript, Tailwind CSS, Zustand persisted store). Keep local development **zero-Docker** so `npm run dev` boots immediately on port forwarding.
- **Traceability:** Every implemented Q1 screen or component must be mapped by its Q1 code (e.g., `A2.6`, `C5.3`, `E3.6`) in `docs/Q1_SCREEN_MAP.md`.
- **Definition of Done:** Before finishing any task, run `npm run lint` and `npm run build` and verify zero TypeScript or build errors, plus responsive layout sanity at `375px` (mobile) and `1440px` (desktop).
