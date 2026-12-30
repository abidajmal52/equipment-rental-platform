# Q1 Screen Map

This map traces all 56 Q1 functionality codes named in the implementation requirements to their routes, components, and interactive states. Keep it current when screens are added or changed.

## Customer marketplace

| Screen | Route | Route component | Shared components |
| --- | --- | --- | --- |
| Home | `/` | `src/app/(customer)/page.tsx` | `CustomerShell`, dynamic approved listings, `ListingCard`; verified owners, transparent rent/deposit and payment-review messaging |
| Explore rentals | `/explore` | `src/app/(customer)/explore/page.tsx` | `ExploreView`, dynamic approved listings, `ListingCard`; search, filters, area, daily rent, deposit note, Verified owner badge |
| My bookings | `/bookings` | `src/app/(customer)/bookings/page.tsx` | `BookingsView`; role-aware eight-tab booking hub and request/status cards |
| Booking details | `/bookings/[id]` | `src/app/(customer)/bookings/[id]/page.tsx` | `BookingDetailView`; request confirmation, owner review/decision, price lock, dual-signature payment gate, 2-hour payment window, role-aware paid status, post-payment pickup contact and role-aware handover/return links |
| Digital rental agreement | `/bookings/[id]/agreement` | `src/app/(customer)/bookings/[id]/agreement/page.tsx` | `BookingAgreementView`; printable agreement, dual OTP signing, append-only acceptance record |
| Safe payment checkout | `/bookings/[id]/pay` | `src/app/(customer)/bookings/[id]/pay/page.tsx` | `PaymentCheckoutView`; bKash/Nagad/card hosted-gateway simulation, transparent BDT total, no raw credentials, one-payment guard |
| Payment result and verification | `/bookings/[id]/payment-status` | `src/app/(customer)/bookings/[id]/payment-status/page.tsx` | `PaymentStatusView`, `PaymentHoldStatus`; five provider result states, active status check, transaction mapping and honest settlement/hold state |
| Handover and custody record | `/bookings/[id]/handover` | `src/app/(customer)/bookings/[id]/handover/page.tsx` | `BookingHandoverView`; paid-and-handover-day gates, Owner-only last-four reveal, original-card face match, no-skip condition checklist, issue evidence, guided photo comparisons, dual-role Agree and append-only custody timeline |
| Return and return review | `/bookings/[id]/return` | `src/app/(customer)/bookings/[id]/return/page.tsx` | `BookingReturnView`; Renter-confirmed return place/time in Bangladesh time, one-hour grace calculation, exact handover checklist/photo-angle reuse, side-by-side condition evidence, four Owner outcomes, SMS updates, dispute support guidance and append-only return log |
| List an item | `/list-item` | `src/app/(customer)/list-item/page.tsx` | `ListingWizard`; Verified-only gate; four-step category, details/preview, rent/value/deposit, guided-photo flow |
| Profile | `/profile` | `src/app/(customer)/profile/page.tsx` | `CustomerShell`, Zustand demo store |
| Notifications | `/notifications` | `src/app/(customer)/notifications/page.tsx` | `CustomerShell` |
| Verification | `/verification` | `src/app/(customer)/verification/page.tsx` | `CustomerShell` |
| Account settings | `/settings` | `src/app/(customer)/settings/page.tsx` | `CustomerShell` |
| Help & support | `/help` | `src/app/(customer)/help/page.tsx` | `CustomerShell` |
| Item details and rental request | `/items/[id]` | `src/app/(customer)/items/[id]/page.tsx` | `ItemDetailsView`; availability calendar, date/time picker, transparent cost summary, privacy banner, responsibility table, rules acceptance |

## Authentication and identity

| Screen | Route | Route component | Shared components |
| --- | --- | --- | --- |
| Sign up with Bangladesh phone | `/auth/signup` | `src/app/auth/signup/page.tsx` | `AuthLayout`, SMS inbox, OTP verification, role switcher |
| Passwordless login | `/auth/login` | `src/app/auth/login/page.tsx` | `AuthLayout`, SMS inbox, OTP verification |
| Identity consent | `/verification/consent` | `src/app/(customer)/verification/consent/page.tsx` | Consent checkbox, Zustand verification state |
| NID front/back capture | `/verification/nid-upload` | `src/app/(customer)/verification/nid-upload/page.tsx` | `ProtectedNid`, `NidMockCard`, upload preview/progress |
| NID information review | `/verification/nid-review` | `src/app/(customer)/verification/nid-review/page.tsx` | `ProtectedNid`, `NidMockCard`, masked data and manual-review status |
| Live selfie | `/verification/selfie` | `src/app/(customer)/verification/selfie/page.tsx` | `ProtectedNid`, capture/retake preview, W5.1 task creation |

## Admin operations

| Screen | Route | Route component | Shared components |
| --- | --- | --- | --- |
| Dashboard | `/admin` | `src/app/admin/page.tsx` | `AdminShell`, `AdminDashboard` |
| Work List | `/admin/work-list` | `src/app/admin/work-list/page.tsx` | `AdminShell`, `AdminTablePage` |
| Identity Verification | `/admin/identity-verification` | `src/app/admin/identity-verification/page.tsx` | `AdminShell`, `AdminTablePage` |
| Listing Reviews | `/admin/listing-reviews` | `src/app/admin/listing-reviews/page.tsx` | `AdminShell`, `AdminListingReview`; guided-photo/item/rent/deposit review, reason modal, approve/reject/corrections |
| Bookings | `/admin/bookings` | `src/app/admin/bookings/page.tsx` | `AdminShell`, `AdminBookingsView`; live booking/payment/return state, search, status filters and detail drawer |
| Payments | `/admin/payments` | `src/app/admin/payments/page.tsx` | `AdminShell`, `AdminPaymentsView`; 1-to-1 payment register, transaction/hold/settlement visibility, manual refund and settlement review rows linked to W5.1 |
| Handover and Return | `/admin/handover-return` | `src/app/admin/handover-return/page.tsx` | `AdminShell`, `AdminHandoverView`; live W5.1 mismatch/return review, return evidence drawer, handover and return timeline, read-only custody events, no NID numbers or document photos |
| User Management | `/admin/users` | `src/app/admin/users/page.tsx` | `AdminShell`, `AdminUsersView`; users derived from bookings/listings and live verification status, role filters, search and restricted-profile drawer |
| Notifications | `/admin/notifications` | `src/app/admin/notifications/page.tsx` | `AdminShell`, `AdminNotificationsView`; live persisted SMS event statuses, search/filter/detail drawer and OTP-masked message bodies |
| Audit Activity | `/admin/audit-activity` | `src/app/admin/audit-activity/page.tsx` | `AdminShell`, `AdminAuditView`; append-only timestamped identity/NID access, approval, listing, agreement, payment, handover and return events |

## Explicitly supplied requirement codes

The Q1 source functionality register was not included. The mappings below cover named codes and descriptions supplied in the user instructions; unnamed identifiers in the 56-item range are not fabricated.

| Code | Requirement reference | Route and component mapping | Starter coverage |
| --- | --- | --- | --- |
| `W4.2` | SMS for important marketplace steps | `/verification`, demo bar SMS inbox | `SmsFeedback`, `SmsInboxDrawer`, persisted SMS state in `src/lib/store.ts`; Sending, Sent, Failed, resend countdown states |
| `W5.1` | Admin work list | `/admin`, `/admin/work-list` | Dashboard pending/completed summaries and `WorkListView`; search, category filters, task detail and resolve drawers |
| `A1.1` | Sign up with Bangladesh phone | `/auth/signup` | Three-step welcome, OTP, and registration-success flow; 6-digit OTP grid, 2-minute expiry, 3-attempt lockout, and SMS inbox |
| `A1.3` | Passwordless phone login | `/auth/login` | Phone/OTP flow with loading, inline errors, resend, and profile redirect |
| `A2.1` | NID consent | `/verification/consent` | Bangla-first consent explanation and required active checkbox |
| `A2.2` | NID front/back capture | `/verification/nid-upload` | Camera/gallery inputs, framing guidance, preview, retake, progress, success/error states, and mock cards |
| `A2.3` | Review entered/extracted NID information | `/verification/nid-review` | Masked NID, full-name/DOB fields, document previews, and explicit manual-review status |
| `A2.5` | Live selfie | `/verification/selfie` | Camera frame, oval guide, capture/retake preview, submission confirmation, and W5.1 task creation |
| `A2.9` | Protect NID documents | Protected `/verification/nid-*` routes | `ProtectedNid` shows restricted-access and Access Denied states for Guest; public profile/listing surfaces never render full NID data |
| `A2.6` | Admin approve/refuse identity | `/admin/identity-verification` | Split-screen admin review, approve/reject/resubmission confirmation modals, and mandatory reason |
| `A2.7` | Verified badge | Profile, listing owners, renter/booking, handover and admin identity | `VerificationBadge` supports pending, verified, and rejected states |
| `B1.1` | Choose item type | `/list-item` | Nine photo-backed category cards; extensible category data |
| `B1.3` | Give item details | `/list-item` | Structured item form and live listing preview; preview toggle on mobile |
| `B1.5` | Set rent and rental days | `/list-item` | Daily rent, minimum/maximum days capped at 7, available-day chips and minimum price summary |
| `F2.1` | Write item value | `/list-item` | Separate estimated current value input with valuation explanation |
| `F2.3` | Suggest security deposit | `/list-item` | Value-based suggested range, owner-selected deposit and explicit platform-rule/owner-confirmation caveat |
| `E1.1` | Guided item photos | `/list-item` | Six view/damage/accessory slots; camera/gallery, previews, reorder, remove and browser-side image compression |
| `B5.2` | Admin checks listing | `/admin/listing-reviews` | Admin review task is created on submit; approval publishes into `/explore`; reject/corrections record mandatory reason and notify owner in demo SMS inbox |
| `B2.6` | See the item page | `/items/[id]` | Editorial equipment details, interactive condition-photo gallery, owner Verified badge, accessories, specifications, daily rent, deposit, item value context, and sticky booking summary; valid request creates a booking, W5.1 task, and W4.2 owner SMS |
| `A3.1` | Handover-day identity reveal | `/bookings/[id]/handover`; `BookingHandoverView` | On the scheduled day for a Paid/Confirmed booking, only the Owner sees the verified renter photo, Verified badge and last four NID digits; details are hidden from renters, guests, admins, and after custody transfer/return |
| `A3.2` | Match face and original physical NID | `/bookings/[id]/handover`; `BookingHandoverView`, `useRentalStore.setHandoverFaceCardStatus` | Owner records Matches / Does not match after the physical-card instruction; mismatch halts the flow, leaves payment/settlement state unchanged, and creates a high-priority W5.1 Handover alert |
| `A5.1` | Contact details stay private until payment is verified | `/items/[id]`; `ItemDetailsView` | Shows general area only; masked contact/privacy notice explains phone and exact pickup details unlock only when payment is confirmed Paid; no chat |
| `C1.1` | Availability calendar | `/items/[id]`; `AccessCalendar` | Available, booked, and unavailable date states; past, booked, and unavailable dates cannot be selected |
| `C2.1` | Date and time picker | `/items/[id]`; `ItemDetailsView` | Rental start/end dates plus pickup/return times; rejects invalid ranges and periods longer than seven days |
| `C2.4` | Show the full cost | `/items/[id]`; booking summary | Daily rent, rental days, total rent, selected deposit, explicit ৳ 0 platform fee, and total payable |
| `F1.1` | Show who pays | `/items/[id]`; responsibility table | Separates renter and owner responsibilities, deposit, agreed charges, new damage, loss, and pre-existing photographed damage |
| `C3.1` | Show rental rules | `/items/[id]`; `RentalRules` | Scrollable rules cover rental duration, pickup, item condition, deposit, common cancellation, payment, handover/return, and mutual responsibilities |
| `C3.4` | Accept rental rules | `/items/[id]`; `RentalRules`, `ItemDetailsView` | Request remains disabled until valid dates and explicit unchecked-by-default acceptance; acceptance timestamp is stored with the booking request |
| `C4.1` | Send a rental request | `/items/[id]` → `/bookings/[id]` | Final request review shows item, dates/times, total, deposit, owner, purpose, and pending status; submission ends in a request confirmation detail view |
| `C1.4` | Stop double booking | `/items/[id]`; `AccessCalendar`, `useRentalStore.addBooking` | Requested/accepted date ranges are immediately marked unavailable; overlapping attempts show a booking-conflict alert and are rejected by the store action |
| `C4.9` | My Bookings | `/bookings`, `/bookings/[id]` | Role-aware booking hub with All, Pending, Accepted, Payment pending, Active rental, Return pending, Completed, and Rejected tabs; item, parties, date, total, status, and details |
| `C2.8` | Keep the agreed price fixed | `/bookings/[id]`; `BookingDetailView` | Daily rate, deposit, rental total, and payable total are snapshotted on request and locked on owner acceptance; listing edits do not change the booking |
| `C4.3` | Owner reviews renter | `/bookings/[id]`; `BookingDetailView` | Owner sees renter name/photo, verification badge/status, rental purpose, dates, and item; owner UI explicitly denies NID document access |
| `C4.4` | Owner accepts or refuses request | `/bookings/[id]`; `BookingDetailView` | Acceptance and reason-required refusal confirmation update booking state, release refused dates, and send W4.2 booking-update SMS |
| `C5.1` | Auto-filled rental agreement | `/bookings/[id]/agreement`; `BookingAgreementView` | Printable agreement captures parties, item, schedule, locked cost, payment, pickup/return, rules, and responsibilities |
| `C5.3` | Dual OTP agreement signing | `/bookings/[id]/agreement`; `AgreementSignerPanel`, SMS inbox | Owner and Renter must review, explicitly accept, receive separate 6-digit SMS OTPs, and verify each signature |
| `C5.4` | Agreement acceptance is append-only | `/bookings/[id]/agreement`; `BookingAgreementView` | Acceptance record displays version, booking reference, both timestamps, and OTP verification; signatures cannot be edited or deleted, and payment remains locked until both sign |
| `C4.8` | Pay to confirm booking | `/bookings/[id]`; `BookingDetailView`, `PaymentWindow` | Pay CTA appears only after both OTP signatures; 2-hour countdown begins with the second signature and expires without silently confirming the booking |
| `D1.3` | Pay on a safe page | `/bookings/[id]/pay`; `PaymentCheckoutView` | bKash, Nagad and hosted-card simulations; booking/item/cost summary and security indicators; never requests or stores PIN/card credentials |
| `D1.4` | One payment per booking; prevent duplicate initiation | `/bookings/[id]/pay`, `/bookings/[id]/payment-status`, `/admin/payments`; `useRentalStore.beginPayment` | Payment ID is stable 1-to-1 with Booking ID; pending/verification/success states block duplicates; failed/cancelled retries reuse the same Payment ID |
| `D2.1` | Show payment result | `/bookings/[id]/payment-status`; `PaymentStatusView` | Payment successful, pending, failed, cancelled, and verification-required result states display Booking ID, Payment ID, and transaction reference |
| `D2.2` | Actively verify payment | `/bookings/[id]/payment-status`; `PaymentStatusView`, demo bar | Checking state queries the simulated provider and returns Verified, Verification failed, or Pending; screenshots and redirects never confirm payment |
| `D2.3` | Show paid status to both parties and admins | `/bookings/[id]`, `/admin/payments`; `BookingDetailView`, `AdminPaymentsView` | Renter sees amount/TrxID/hold state; Owner sees confirmed payment and pending settlement; pickup contact unlocks only after Paid; no credentials are shown |
| `D3.1` | Hold funds only when the provider confirms the arrangement | `/bookings/[id]`, `/bookings/[id]/payment-status`, `/admin/payments`; `PaymentHoldStatus` | Funds on Hold appears only after successful verification plus explicit provider hold confirmation; otherwise the UI says Payment Verified — Pending Manual Settlement; settlement/refund reviews are W5.1 tasks |
| `E3.3` | Start the condition-check gate | `/bookings/[id]/handover`; `BookingHandoverView`, `useRentalStore` | Checklist remains locked unless payment is Paid, the booking is Confirmed and Owner records a matching physical-card check on pickup day |
| `E2.1` | Inspect category-specific handover checklist | `/bookings/[id]/handover`; `BookingHandoverView` | Six category-specific checks for cameras, laptops, audio, projectors and tools, with a general six-point fallback |
| `E2.3` | Document every “No” answer | `/bookings/[id]/handover`; `BookingHandoverView` | Each No answer requires a compressed issue photo and short note before completion |
| `E3.4` | Confirm renter tested the item | `/bookings/[id]/handover`; `BookingHandoverView`, `useRentalStore.setHandoverTestConfirmed` | Only the Renter demo role can confirm turning on and testing the item; this is required before Agree |
| `E2.5` | Handover cannot skip required checklist items | `/bookings/[id]/handover`; `BookingHandoverView`, `useRentalStore.agreeToHandover` | Agree stays disabled until every Yes/No response has complete evidence, the Renter test confirmation is recorded, and all original-angle handover photos are captured; remaining count is shown |
| `E3.5` | Capture handover photos | `/bookings/[id]/handover`; `BookingHandoverView` | Camera/gallery capture slots use the original listing photo angles for side-by-side condition comparison |
| `E3.6` | Mutual Owner and Renter Agree | `/bookings/[id]/handover`; `BookingHandoverView`, `useRentalStore.agreeToHandover` | Demo role switcher lets both parties confirm; only the second Agree changes the booking to Active Rental and starts its timer; no QR scan |
| `E5.3` | Record custody transfer details | `/bookings/[id]/handover`; `BookingHandoverView`, `HandoverLogEntry` | Append-only timeline records giver, taker, Dhaka timestamp, handover area/place and completed-check summary |
| `E4.1` | Start the return | `/bookings/[id]/return`; `BookingReturnView`, `useRentalStore.startReturn` | Renter-only action on an Active Rental after custody transfer; confirms return location/time in Asia/Dhaka and clearly marks on-time vs. late with a one-hour grace period |
| `E4.2` | Repeat the handover check at return | `/bookings/[id]/return`; `BookingReturnView`, `HandoverRecord` | Reuses the stored handover checklist labels and photo slots exactly; Owner records each Yes/No, required evidence for No, and side-by-side handover/return photos |
| `E4.4` | Owner records the return result | `/bookings/[id]/return`, `/admin/handover-return`, `/admin/work-list`; `BookingReturnView`, `AdminHandoverView`, `useRentalStore.recordReturnOutcome` | All fine appends Return completed, marks Completed / Return Verified, sends SMS and queues manual financial settlement; New damage, Part missing or Late append flagged events, retain existing payment/hold state and create a high-priority return-review task |
| `E5.6` | Custody log entries are append-only | `/bookings/[id]/handover`, `/admin/handover-return`; `BookingHandoverView`, `AdminHandoverView` | Permanent “Immutable Record — No Edit or Delete” marker; UI has no edit/delete controls and Admin sees completed custody events read-only |

### Traceability coverage

The requirement table contains 56 unique code rows. Every code named in the supplied Q1 implementation requirements is mapped to a route, component, and described interaction; no unsupported feature code or behavior is inferred.

## Shared UI and state

| Concern | Location |
| --- | --- |
| Brand, semantic colors, and typography tokens | `src/app/globals.css`, `src/app/layout.tsx` |
| Customer responsive header and bottom navigation | `src/components/customer-shell.tsx` |
| Admin responsive operations navigation | `src/components/admin-shell.tsx` |
| Demo role persistence, seeded bookings, 1-to-1 payments, handover/return checklists and photos, settlement/dispute tasks, SMS, and append-only custody/audit logs | `src/lib/store.ts`, `src/lib/data.ts`, `src/lib/rental-time.ts` |
| Booking request, double-booking guard, fixed-price snapshot, agreement and payment state, 2-hour deadline, duplicate-payment guard, and audit timestamps | `src/components/item-details-view.tsx`, `src/components/bookings-view.tsx`, `src/components/booking-detail-view.tsx`, `src/components/booking-agreement-view.tsx`, `src/components/payment-checkout-view.tsx`, `src/components/payment-status-view.tsx`, `src/lib/data.ts`, `src/lib/store.ts` |
| SMS feedback and simulated inbox | `src/components/sms-feedback.tsx`, `src/components/sms-inbox.tsx` |
| Interactive work list | `src/components/work-list-view.tsx`, `src/lib/store.ts` |
| Verification and protected documents | `src/components/verification-badge.tsx`, `src/components/protected-nid.tsx`, `src/components/nid-mock-card.tsx`, `src/components/admin-identity-review.tsx` |
| Listing submission and moderation state | `src/components/listing-wizard.tsx`, `src/components/admin-listing-review.tsx`, `src/lib/store.ts` |
| Handover status gates, evidence completeness, dual-party transition, mismatch work tasks and custody history | `src/components/booking-handover-view.tsx`, `src/components/admin-handover-view.tsx`, `src/lib/store.ts`, `src/lib/data.ts` |
| Return start, Bangladesh-time grace-period calculation, repeated inspection, immutable outcome, W5.1 settlement/dispute routing, SMS and audit records | `src/components/booking-return-view.tsx`, `src/components/admin-handover-view.tsx`, `src/lib/rental-time.ts`, `src/lib/store.ts`, `src/lib/data.ts` |
| Currency formatting | `src/lib/format.ts` |
