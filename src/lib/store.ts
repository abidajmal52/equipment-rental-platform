"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  seededBookings,
  seededPayments,
  type AuditEvent,
  type Booking,
  type HandoverChecklistItem,
  type HandoverLogEntry,
  type HandoverRecord,
  type Listing,
  type Payment,
  type PaymentProvider,
  type PaymentSimulationOutcome,
  type ReturnOutcome,
} from "@/lib/data";
import { isReturnLate } from "@/lib/rental-time";

export type DemoRole = "Guest" | "Renter" | "Owner" | "Admin";

export type VerificationStatus = "Pending" | "Verified" | "Rejected";

export type SmsEvent =
  | "registration-otp"
  | "login-otp"
  | "identity-update"
  | "listing-update"
  | "rental-request"
  | "booking-update"
  | "agreement"
  | "payment-update"
  | "handover"
  | "return-update";

export type SmsStatus = "Sending" | "Sent" | "Failed";

export type SmsMessage = {
  id: string;
  event: SmsEvent;
  recipient: string;
  title: string;
  message: string;
  otp?: string;
  status: SmsStatus;
  createdAt: string;
};

export type WorkTaskCategory =
  | "Identity verification"
  | "Listing approval"
  | "Rental request"
  | "Agreement"
  | "Payment verification"
  | "Handover"
  | "Return review"
  | "Financial settlement";

export type WorkTask = {
  id: string;
  title: string;
  reference: string;
  category: WorkTaskCategory;
  relatedUser: string;
  relatedItem: string;
  createdAt: string;
  status: "Pending" | "In progress" | "Completed";
  priority: "High" | "Normal";
  actionHref: string;
};

const paymentInProgressStatuses = new Set<Payment["status"]>(["Payment pending", "Payment verification required"]);

function localDateKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function isHandoverDay(booking: Booking) {
  return Boolean(booking.startDate && booking.startDate === localDateKey());
}

export type ListingPhotoSlot =
  | "Front view"
  | "Back view"
  | "Side view"
  | "Important details"
  | "Existing visible damage"
  | "Accessories";

export type ListingSubmission = {
  id: string;
  title: string;
  category: string;
  brand: string;
  model: string;
  description: string;
  condition: string;
  accessories: string;
  specifications: string;
  dailyRent: number;
  minimumDays: number;
  maximumDays: number;
  availableDays: string[];
  estimatedValue: number;
  deposit: number;
  photos: Array<{ slot: ListingPhotoSlot; dataUrl: string }>;
  owner: string;
  ownerPhone: string;
  status: "Pending Admin Review" | "Approved" | "Rejected" | "Corrections Requested";
  createdAt: string;
  adminReason: string;
};

type RentalStore = {
  role: DemoRole;
  bookings: Booking[];
  payments: Payment[];
  paymentSimulationOutcome: PaymentSimulationOutcome;
  paymentSimulationHeldFundsConfirmed: boolean;
  smsMessages: SmsMessage[];
  smsInboxOpen: boolean;
  workTasks: WorkTask[];
  listingSubmissions: ListingSubmission[];
  publishedListings: Listing[];
  handoverRecords: Record<string, HandoverRecord>;
  auditEvents: AuditEvent[];
  phone: string;
  verificationStatus: VerificationStatus;
  verificationName: string;
  maskedNid: string;
  nidDob: string;
  consentAccepted: boolean;
  nidFrontCaptured: boolean;
  nidBackCaptured: boolean;
  selfieCaptured: boolean;
  submissionTimestamp: string | null;
  verificationReason: string;
  setPhone: (phone: string) => void;
  setConsentAccepted: (accepted: boolean) => void;
  setDocumentCaptured: (side: "front" | "back" | "selfie") => void;
  submitVerification: () => void;
  setVerificationStatus: (status: VerificationStatus, reason?: string) => void;
  addAuditEvent: (event: Omit<AuditEvent, "id" | "at">) => void;
  setRole: (role: DemoRole) => void;
  setPaymentSimulationOutcome: (outcome: PaymentSimulationOutcome) => void;
  setPaymentSimulationHeldFundsConfirmed: (confirmed: boolean) => void;
  beginPayment: (bookingId: string, provider: PaymentProvider) => string | null;
  cancelPayment: (bookingId: string, provider: PaymentProvider) => void;
  verifyPayment: (bookingId: string) => void;
  ensurePaymentDeadline: (bookingId: string) => void;
  addBooking: (booking: Booking) => boolean;
  respondToBooking: (id: string, response: "Accepted" | "Rejected", reason?: string) => void;
  markAgreementReviewed: (id: string, signer: "owner" | "renter") => void;
  setAgreementOtp: (id: string, signer: "owner" | "renter", code: string, sentAt: string) => void;
  verifyAgreementOtp: (id: string, signer: "owner" | "renter", code: string, signedAt: string) => boolean;
  addSmsMessage: (message: SmsMessage) => void;
  updateSmsStatus: (id: string, status: SmsStatus) => void;
  setSmsInboxOpen: (open: boolean) => void;
  resolveTask: (id: string) => void;
  addTask: (task: WorkTask) => void;
  submitListing: (submission: ListingSubmission) => void;
  reviewListing: (id: string, status: ListingSubmission["status"], reason: string) => void;
  initializeHandover: (bookingId: string, checklistLabels: string[], photoSlots: string[]) => void;
  setHandoverFaceCardStatus: (bookingId: string, status: "Matches" | "Does not match") => boolean;
  setHandoverChecklistAnswer: (bookingId: string, itemId: string, answer: Exclude<HandoverChecklistItem["answer"], null>) => void;
  updateHandoverIssue: (bookingId: string, itemId: string, field: "issuePhoto" | "issueNote", value: string) => void;
  setHandoverTestConfirmed: (bookingId: string, confirmed: boolean) => void;
  captureHandoverPhoto: (bookingId: string, slot: string, photo: string) => void;
  agreeToHandover: (bookingId: string) => boolean;
  startReturn: (bookingId: string, location: string, reportedAt: string) => boolean;
  setReturnChecklistAnswer: (bookingId: string, itemId: string, answer: Exclude<HandoverChecklistItem["answer"], null>) => void;
  updateReturnIssue: (bookingId: string, itemId: string, field: "issuePhoto" | "issueNote", value: string) => void;
  captureReturnPhoto: (bookingId: string, slot: string, photo: string) => void;
  recordReturnOutcome: (bookingId: string, outcome: ReturnOutcome) => boolean;
};

function isAuthorizedHandoverParty(
  state: Pick<RentalStore, "role" | "verificationName">,
  booking: Booking,
) {
  return state.role === "Owner"
    ? booking.owner === "Karim Ahmed"
    : state.role === "Renter" && (!booking.renterName || booking.renterName === state.verificationName);
}

const seedTasks: WorkTask[] = [
  { id: "1", title: "NID verification review", reference: "ID-0842", category: "Identity verification", relatedUser: "Mahmud Hasan", relatedItem: "Bangladesh NID + live selfie", createdAt: "2026-12-30 09:42", status: "Pending", priority: "High", actionHref: "/admin/identity-verification" },
  { id: "2", title: "Approve new Canon EOS R6 listing", reference: "LS-0219", category: "Listing approval", relatedUser: "Mahmud Hasan", relatedItem: "Canon EOS R6 Mark II", createdAt: "2026-12-30 10:18", status: "Pending", priority: "Normal", actionHref: "/admin/listing-reviews" },
  { id: "3", title: "New Sony rental request", reference: "BK-24019", category: "Rental request", relatedUser: "Rafi Ahmed", relatedItem: "Sony A7 III + 50mm lens", createdAt: "2026-12-30 11:05", status: "Pending", priority: "High", actionHref: "/admin/bookings" },
  { id: "4", title: "Rental agreement awaiting signature", reference: "AG-0088", category: "Agreement", relatedUser: "Rafi Ahmed", relatedItem: "Sony A7 III + 50mm lens", createdAt: "2026-12-30 11:28", status: "In progress", priority: "High", actionHref: "/admin/bookings" },
  { id: "5", title: "Verify booking payment", reference: "PM-24118", category: "Payment verification", relatedUser: "Nusrat Jahan", relatedItem: "MacBook Pro 14″ · M2", createdAt: "2026-12-30 12:10", status: "Pending", priority: "Normal", actionHref: "/admin/payments" },
  { id: "6", title: "Prepare handover checklist", reference: "BK-24018", category: "Handover", relatedUser: "Nusrat Jahan", relatedItem: "MacBook Pro 14″ · M2", createdAt: "2026-12-30 12:35", status: "Pending", priority: "Normal", actionHref: "/admin/handover-return" },
  { id: "7", title: "Review returned RØDE microphone", reference: "BK-24017", category: "Return review", relatedUser: "Tanvir Hasan", relatedItem: "RØDE Wireless GO II", createdAt: "2026-12-30 13:02", status: "Pending", priority: "High", actionHref: "/admin/handover-return" },
  { id: "8", title: "Manual owner payout review", reference: "PY-0118", category: "Financial settlement", relatedUser: "Karim Ahmed", relatedItem: "Sony A7 III rentals", createdAt: "2026-12-30 13:40", status: "Pending", priority: "Normal", actionHref: "/admin/payments" },
  { id: "settlement-BK-24019", title: "Manual owner settlement review", reference: "BK-24019", category: "Financial settlement", relatedUser: "Karim Ahmed", relatedItem: "Sony A7 III + 50mm lens", createdAt: "2026-12-30 11:11", status: "Pending", priority: "Normal", actionHref: "/admin/payments" },
  { id: "refund-BK-24003", title: "Security deposit refund review", reference: "BK-24003", category: "Financial settlement", relatedUser: "Rafi Ahmed", relatedItem: "DJI Mini 3 Pro Fly More", createdAt: "2026-12-30 05:00", status: "Pending", priority: "High", actionHref: "/admin/payments" },
  { id: "9", title: "Identity verification completed", reference: "ID-0839", category: "Identity verification", relatedUser: "Sadia Rahman", relatedItem: "Bangladesh NID + live selfie", createdAt: "2026-12-29 16:20", status: "Completed", priority: "Normal", actionHref: "/admin/identity-verification" },
];

const seedSms: SmsMessage[] = [
  { id: "sms-1", event: "login-otp", recipient: "+880 1712 345 428", title: "লগইন OTP", message: "লগইন নিশ্চিত করতে এই কোডটি ব্যবহার করুন: 482196। কোডটি কাউকে দেবেন না।", otp: "482196", status: "Sent", createdAt: "আজ, সকাল ১০:২০" },
  { id: "sms-2", event: "payment-update", recipient: "+880 1712 345 428", title: "পেমেন্ট আপডেট", message: "BK-24019-এর পেমেন্ট রেকর্ড পর্যালোচনায় আছে। যাচাই হলে বুকিং নিশ্চিত হবে।", status: "Sent", createdAt: "আজ, সকাল ৯:48" },
];

const seedAuditEvents: AuditEvent[] = [
  { id: "audit-agreement-owner-BK-24019", category: "Agreement", event: "Owner agreement OTP verified", actor: "Karim Ahmed", reference: "BK-24019", summary: "Owner reviewed and OTP-signed agreement version 1.0.", at: "2026-12-30T10:56:00.000Z" },
  { id: "audit-agreement-renter-BK-24019", category: "Agreement", event: "Renter agreement OTP verified", actor: "Rafi Ahmed", reference: "BK-24019", summary: "Renter reviewed and OTP-signed agreement version 1.0.", at: "2026-12-30T11:05:00.000Z" },
  { id: "audit-payment-BK-24019", category: "Payment", event: "Provider payment verified", actor: "System · Payment provider", reference: "BK-24019", summary: "Payment verified; pending manual settlement. Provider did not confirm held funds.", at: "2026-12-30T11:11:00.000Z" },
];

function createAuditEvent(
  category: AuditEvent["category"],
  event: string,
  actor: string,
  reference: string,
  summary: string,
  at = new Date().toISOString(),
): AuditEvent {
  return {
    id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    category,
    event,
    actor,
    reference,
    summary,
    at,
  };
}

function isReturnChecklistComplete(items: HandoverChecklistItem[] | undefined) {
  if (!items?.length) return false;
  return items.every((item) =>
    item.answer === "Yes" ||
    (item.answer === "No" && Boolean(item.issuePhoto) && Boolean(item.issueNote?.trim())),
  );
}

export const useRentalStore = create<RentalStore>()(
  persist(
    (set, get) => ({
      role: "Guest",
      bookings: seededBookings,
      payments: seededPayments,
      paymentSimulationOutcome: "success",
      paymentSimulationHeldFundsConfirmed: false,
      smsMessages: seedSms,
      smsInboxOpen: false,
      workTasks: seedTasks,
      listingSubmissions: [],
      publishedListings: [],
      handoverRecords: {},
      auditEvents: seedAuditEvents,
      phone: "+880",
      verificationStatus: "Pending",
      verificationName: "Rafi Ahmed",
      maskedNid: "•••• •••• 4281",
      nidDob: "12 April 1996",
      consentAccepted: false,
      nidFrontCaptured: false,
      nidBackCaptured: false,
      selfieCaptured: false,
      submissionTimestamp: null,
      verificationReason: "",
      setRole: (role) => set({ role }),
      setPhone: (phone) => set({ phone }),
      setConsentAccepted: (accepted) => set({ consentAccepted: accepted }),
      setDocumentCaptured: (side) =>
        set(() => side === "front"
          ? { nidFrontCaptured: true }
          : side === "back"
            ? { nidBackCaptured: true }
            : { selfieCaptured: true }),
      submitVerification: () =>
        set(() => ({
          verificationStatus: "Pending",
          submissionTimestamp: "30 December 2026, ২:২০ PM",
          verificationReason: "",
        })),
      setVerificationStatus: (status, reason = "") =>
        set((state) => {
          const event = status === "Verified"
            ? "Identity verification approved"
            : status === "Rejected"
              ? "Identity verification rejected"
              : "Identity resubmission requested";
          return {
            verificationStatus: status,
            verificationReason: reason,
            auditEvents: [...state.auditEvents, createAuditEvent(
              "Identity",
              event,
              "Admin · System Admin",
              "ID-Rafi Ahmed",
              "Manual review decision recorded with a mandatory admin reason.",
            )],
          };
        }),
      addAuditEvent: (event) =>
        set((state) => ({ auditEvents: [...state.auditEvents, createAuditEvent(
          event.category,
          event.event,
          event.actor,
          event.reference,
          event.summary,
        )] })),
      setPaymentSimulationOutcome: (paymentSimulationOutcome) => set({ paymentSimulationOutcome }),
      setPaymentSimulationHeldFundsConfirmed: (paymentSimulationHeldFundsConfirmed) => set({ paymentSimulationHeldFundsConfirmed }),
      ensurePaymentDeadline: (bookingId) =>
        set((state) => ({
          bookings: state.bookings.map((booking) => {
            if (booking.id !== bookingId || booking.paymentDeadlineAt || !booking.ownerSignedAt || !booking.renterSignedAt) return booking;
            const lastSignature = Math.max(Date.parse(booking.ownerSignedAt), Date.parse(booking.renterSignedAt));
            return Number.isFinite(lastSignature)
              ? { ...booking, paymentDeadlineAt: new Date(lastSignature + 2 * 60 * 60 * 1000).toISOString() }
              : booking;
          }),
        })),
      beginPayment: (bookingId, provider) => {
        let paymentId: string | null = null;
        set((state) => {
          const booking = state.bookings.find((item) => item.id === bookingId);
          const existing = state.payments.find((item) => item.bookingId === bookingId);
          if (
            state.role !== "Renter" ||
            !booking ||
            !booking.ownerSignedAt ||
            !booking.renterSignedAt ||
            booking.status !== "Payment pending" ||
            booking.paymentStatus === "Paid" ||
            (booking.paymentDeadlineAt && Date.parse(booking.paymentDeadlineAt) <= Date.now()) ||
            (existing && (existing.status === "Payment successful" || paymentInProgressStatuses.has(existing.status)))
          ) return state;

          const now = new Date().toISOString();
          paymentId = existing?.id ?? `PM-${booking.id}`;
          const payment: Payment = {
            id: paymentId,
            bookingId,
            transactionReference: `${provider.replaceAll(" ", "").toUpperCase()}-${Date.now().toString(36).toUpperCase()}`,
            provider,
            amount: booking.totalAmountSnapshot ?? booking.totalAmountPayable ?? booking.price + (booking.depositAmount ?? 0),
            rentalAmount: booking.price,
            depositAmount: booking.depositSnapshot ?? booking.depositAmount ?? 0,
            platformFee: booking.platformFee ?? 0,
            status: state.paymentSimulationOutcome === "success"
              ? "Payment verification required"
              : state.paymentSimulationOutcome === "pending"
                ? "Payment pending"
                : "Payment failed",
            verificationResult: state.paymentSimulationOutcome === "failed" ? "Verification failed" : undefined,
            simulationOutcome: state.paymentSimulationOutcome,
            providerConfirmsHold: state.paymentSimulationHeldFundsConfirmed,
            heldFundsConfirmed: false,
            settlementStatus: "Pending manual settlement",
            refundStatus: existing?.refundStatus ?? "Not requested",
            createdAt: existing?.createdAt ?? now,
            updatedAt: now,
          };
          const taskId = `payment-${bookingId}`;
          const paymentTask: WorkTask = {
            id: taskId,
            title: "Verify booking payment",
            reference: payment.id,
            category: "Payment verification",
            relatedUser: booking.renterName ?? "Renter",
            relatedItem: booking.listing,
            createdAt: now.slice(0, 16).replace("T", " "),
            status: payment.status === "Payment failed" ? "Completed" : "Pending",
            priority: "High",
            actionHref: "/admin/payments",
          };
          const workTasks = state.workTasks.some((task) => task.id === taskId)
            ? state.workTasks.map((task) => task.id === taskId ? paymentTask : task)
            : [paymentTask, ...state.workTasks];
          return {
            payments: existing
              ? state.payments.map((item) => item.bookingId === bookingId ? payment : item)
              : [payment, ...state.payments],
            workTasks,
          };
        });
        return paymentId;
      },
      cancelPayment: (bookingId, provider) =>
        set((state) => {
          const booking = state.bookings.find((item) => item.id === bookingId);
          const existing = state.payments.find((item) => item.bookingId === bookingId);
          if (!booking || booking.paymentStatus === "Paid" || existing?.status === "Payment successful") return state;
          const now = new Date().toISOString();
          const payment: Payment = {
            id: existing?.id ?? `PM-${booking.id}`,
            bookingId,
            transactionReference: existing?.transactionReference ?? `${provider.replaceAll(" ", "").toUpperCase()}-${Date.now().toString(36).toUpperCase()}`,
            provider: existing?.provider ?? provider,
            amount: booking.totalAmountSnapshot ?? booking.totalAmountPayable ?? booking.price + (booking.depositAmount ?? 0),
            rentalAmount: booking.price,
            depositAmount: booking.depositSnapshot ?? booking.depositAmount ?? 0,
            platformFee: booking.platformFee ?? 0,
            status: "Payment cancelled",
            simulationOutcome: existing?.simulationOutcome ?? state.paymentSimulationOutcome,
            providerConfirmsHold: false,
            heldFundsConfirmed: false,
            settlementStatus: "Pending manual settlement",
            refundStatus: existing?.refundStatus ?? "Not requested",
            createdAt: existing?.createdAt ?? now,
            updatedAt: now,
          };
          const taskId = `payment-${bookingId}`;
          return {
            payments: existing
              ? state.payments.map((item) => item.bookingId === bookingId ? payment : item)
              : [payment, ...state.payments],
            workTasks: state.workTasks.map((task) => task.id === taskId ? { ...task, status: "Completed" } : task),
          };
        }),
      verifyPayment: (bookingId) =>
        set((state) => {
          const payment = state.payments.find((item) => item.bookingId === bookingId);
          const canRecheckFailure = payment?.status === "Payment failed" && payment.verificationResult === "Verification failed";
          if (!payment || (!paymentInProgressStatuses.has(payment.status) && !canRecheckFailure)) return state;
          const now = new Date().toISOString();
          if (state.paymentSimulationOutcome === "pending") {
            return {
              payments: state.payments.map((item) => item.bookingId === bookingId
                ? { ...item, status: "Payment pending", verificationResult: "Pending", updatedAt: now }
                : item),
            };
          }

          const verified = state.paymentSimulationOutcome === "success";
          const payments = state.payments.map((item) => item.bookingId === bookingId
            ? {
                ...item,
                status: verified ? "Payment successful" as const : "Payment failed" as const,
                verificationResult: verified ? "Verified" as const : "Verification failed" as const,
                simulationOutcome: state.paymentSimulationOutcome,
                heldFundsConfirmed: verified && item.providerConfirmsHold,
                updatedAt: now,
              }
            : item);
          const taskId = `payment-${bookingId}`;
          const workTasks: WorkTask[] = state.workTasks.map((task) =>
            task.id === taskId ? { ...task, status: "Completed" } : task,
          );
          if (verified && !workTasks.some((task) => task.id === `settlement-${bookingId}`)) {
            const booking = state.bookings.find((item) => item.id === bookingId);
            if (booking) {
              workTasks.unshift({
                id: `settlement-${bookingId}`,
                title: "Manual owner settlement review",
                reference: bookingId,
                category: "Financial settlement",
                relatedUser: booking.owner,
                relatedItem: booking.listing,
                createdAt: now.slice(0, 16).replace("T", " "),
                status: "Pending",
                priority: "Normal",
                actionHref: "/admin/payments",
              });
            }
          }
          return {
            payments,
            bookings: verified
              ? state.bookings.map((booking) => booking.id === bookingId
                ? { ...booking, status: "Confirmed", paymentStatus: "Paid" }
                : booking)
              : state.bookings,
            workTasks,
          };
        }),
      addBooking: (booking) => {
        const overlaps = get().bookings.some((existing) => {
          if (
            !booking.itemId ||
            !booking.startDate ||
            !booking.endDate ||
            existing.itemId !== booking.itemId ||
            !existing.startDate ||
            !existing.endDate ||
            existing.status === "Rejected" ||
            existing.status === "Returned" ||
            existing.status === "Completed"
          ) return false;
          return booking.startDate <= existing.endDate && booking.endDate >= existing.startDate;
        });
        if (overlaps || get().bookings.some((item) => item.id === booking.id)) return false;
        set((state) => ({ bookings: [booking, ...state.bookings] }));
        return true;
      },
      respondToBooking: (id, response, reason = "") =>
        set((state) => ({
          bookings: state.bookings.map((booking) => {
            if (booking.id !== id || booking.status !== "Awaiting confirmation") return booking;
            return response === "Accepted"
              ? {
                  ...booking,
                  status: "Accepted",
                  priceLocked: true,
                  priceLockedAt: new Date().toISOString(),
                  dailyRateSnapshot: booking.dailyRateSnapshot ?? (booking.rentalDays ? booking.price / booking.rentalDays : booking.price),
                  depositSnapshot: booking.depositSnapshot ?? booking.depositAmount ?? 0,
                  totalAmountSnapshot: booking.totalAmountSnapshot ?? booking.totalAmountPayable ?? booking.price,
                }
              : { ...booking, status: "Rejected", decisionReason: reason };
          }),
        })),
      markAgreementReviewed: (id, signer) =>
        set((state) => ({
          bookings: state.bookings.map((booking) => {
            if (booking.id !== id || booking.status !== "Accepted") return booking;
            const field = signer === "owner" ? "ownerAgreementReviewedAt" : "renterAgreementReviewedAt";
            return booking[field] ? booking : { ...booking, [field]: new Date().toISOString() };
          }),
        })),
      setAgreementOtp: (id, signer, code, sentAt) =>
        set((state) => ({
          bookings: state.bookings.map((booking) => {
            if (booking.id !== id || booking.status !== "Accepted") return booking;
            return signer === "owner"
              ? booking.ownerSignedAt ? booking : { ...booking, ownerOtpCode: code, ownerOtpSentAt: sentAt }
              : booking.renterSignedAt ? booking : { ...booking, renterOtpCode: code, renterOtpSentAt: sentAt };
          }),
        })),
      verifyAgreementOtp: (id, signer, code, signedAt) => {
        let verified = false;
        set((state) => {
          const target = state.bookings.find((booking) => booking.id === id);
          if (!target || target.status !== "Accepted") return state;
          const codeMatches = signer === "owner" ? target.ownerOtpCode === code : target.renterOtpCode === code;
          const reviewed = signer === "owner" ? target.ownerAgreementReviewedAt : target.renterAgreementReviewedAt;
          const alreadySigned = signer === "owner" ? target.ownerSignedAt : target.renterSignedAt;
          if (!codeMatches || !reviewed || alreadySigned) return state;
          verified = true;
          return {
            bookings: state.bookings.map((booking) => {
              if (booking.id !== id) return booking;
              const signedBooking = signer === "owner"
                ? { ...booking, ownerSignedAt: signedAt, ownerOtpCode: undefined }
                : { ...booking, renterSignedAt: signedAt, renterOtpCode: undefined };
              return signedBooking.ownerSignedAt && signedBooking.renterSignedAt
                ? {
                    ...signedBooking,
                    status: "Payment pending",
                    paymentDeadlineAt: booking.paymentDeadlineAt ?? new Date(Date.parse(signedAt) + 2 * 60 * 60 * 1000).toISOString(),
                  }
                : signedBooking;
            }),
            auditEvents: [...state.auditEvents, createAuditEvent(
              "Agreement",
              `${signer === "owner" ? "Owner" : "Renter"} agreement OTP verified`,
              signer === "owner" ? target.owner : target.renterName ?? "Renter",
              id,
              `Agreement version 1.0 was reviewed and signed by OTP at ${signedAt}.`,
              signedAt,
            )],
          };
        });
        return verified;
      },
      addSmsMessage: (message) =>
        set((state) => ({ smsMessages: [message, ...state.smsMessages] })),
      updateSmsStatus: (id, status) =>
        set((state) => ({
          smsMessages: state.smsMessages.map((message) =>
            message.id === id ? { ...message, status } : message,
          ),
        })),
      setSmsInboxOpen: (open) => set({ smsInboxOpen: open }),
      resolveTask: (id) =>
        set((state) => ({
          workTasks: state.workTasks.map((task) =>
            task.id === id ? { ...task, status: "Completed" } : task,
          ),
        })),
      addTask: (task) =>
        set((state) => ({ workTasks: [task, ...state.workTasks] })),
      submitListing: (submission) =>
        set((state) => ({
          listingSubmissions: [submission, ...state.listingSubmissions],
          workTasks: [{
            id: `listing-task-${submission.id}`,
            title: "Review new equipment listing",
            reference: submission.id,
            category: "Listing approval",
            relatedUser: submission.owner,
            relatedItem: submission.title,
            createdAt: submission.createdAt,
            status: "Pending",
            priority: "Normal",
            actionHref: "/admin/listing-reviews",
          }, ...state.workTasks],
        })),
      reviewListing: (id, status, reason) =>
        set((state) => {
          const submission = state.listingSubmissions.find((item) => item.id === id);
          const listingSubmissions = state.listingSubmissions.map((item) =>
            item.id === id ? { ...item, status, adminReason: reason } : item,
          );
          const workTasks: WorkTask[] = state.workTasks.map((task) => {
            if (task.reference !== id) return task;
            const taskStatus: WorkTask["status"] =
              status === "Approved" || status === "Rejected" ? "Completed" : "In progress";
            return { ...task, status: taskStatus };
          });
          if (!submission) return { listingSubmissions, workTasks };
          const approvedListing: Listing = {
            id: submission.id,
            name: submission.title,
            category: submission.category,
            location: "Mirpur, Dhaka",
            price: submission.dailyRent,
            owner: submission.owner,
            rating: "New",
            reviews: 0,
            image: submission.photos[0]?.dataUrl ?? "",
            badge: "Owner verified",
            brand: submission.brand,
            model: submission.model,
            deposit: submission.deposit,
            estimatedValue: submission.estimatedValue,
            description: submission.description,
            condition: submission.condition,
            conditionNotes: submission.description,
            accessories: submission.accessories.split(",").map((item) => item.trim()).filter(Boolean),
            specifications: submission.specifications.split(",").map((item) => item.trim()).filter(Boolean),
            photos: submission.photos,
          };
          const publishedListings = status === "Approved"
            ? [approvedListing, ...state.publishedListings.filter((item) => item.id !== id)]
            : state.publishedListings.filter((item) => item.id !== id);
          return {
            listingSubmissions,
            workTasks,
            publishedListings,
            auditEvents: [...state.auditEvents, createAuditEvent(
              "Listing",
              `Listing ${status.toLowerCase()}`,
              "Admin · System Admin",
              id,
              `${submission.title}: decision recorded; review notes remain on the listing submission.`,
            )],
          };
        }),
      initializeHandover: (bookingId, checklistLabels, photoSlots) =>
        set((state) => {
          if (state.handoverRecords[bookingId]) return state;
          if (!state.bookings.some((booking) => booking.id === bookingId)) return state;
          const checklistItems: HandoverChecklistItem[] = checklistLabels.map((label, index) => ({
            id: `check-${index + 1}`,
            label,
            answer: null,
          }));
          const record: HandoverRecord = {
            bookingId,
            faceCardStatus: "Pending",
            checklistItems,
            renterTestConfirmed: false,
            photoSlots: [...photoSlots],
            handoverPhotos: {},
            logs: [],
          };
          return { handoverRecords: { ...state.handoverRecords, [bookingId]: record } };
        }),
      setHandoverFaceCardStatus: (bookingId, status) => {
        let updated = false;
        set((state) => {
          const booking = state.bookings.find((item) => item.id === bookingId);
          const record = state.handoverRecords[bookingId];
          if (
            state.role !== "Owner" ||
            !booking ||
            booking.owner !== "Karim Ahmed" ||
            booking.status !== "Confirmed" ||
            booking.paymentStatus !== "Paid" ||
            !isHandoverDay(booking) ||
            !record ||
            record.faceCardStatus !== "Pending" ||
            booking.renterVerificationStatus !== "Verified"
          ) return state;

          const now = new Date().toISOString();
          const renter = booking.renterName ?? "Renter";
          const log: HandoverLogEntry = {
            id: `identity-${status === "Matches" ? "match" : "mismatch"}-${bookingId}`,
            type: status === "Matches" ? "Identity matched" : "Identity mismatch",
            actor: booking.owner,
            at: now,
            giver: booking.owner,
            taker: renter,
            areaPlace: booking.pickupAddress ?? booking.location,
            checkSummary: status === "Matches"
              ? "Owner inspected the original physical NID and confirmed the renter's face matches."
              : "Owner reported that the renter's face did not match the original physical NID. Handover halted for admin review.",
          };
          const nextRecord: HandoverRecord = {
            ...record,
            faceCardStatus: status,
            faceCardCheckedAt: now,
            logs: [...record.logs, log],
          };
          const workTasks = [...state.workTasks];
          const taskIndex = workTasks.findIndex((task) =>
            task.category === "Handover" && task.reference === bookingId && task.status !== "Completed",
          );
          const nextTask: WorkTask = {
            id: taskIndex >= 0
              ? workTasks[taskIndex].id
              : `handover-${bookingId}-${status === "Matches" ? "check" : "alert"}`,
            title: status === "Matches" ? "Complete equipment handover" : "Handover identity mismatch alert",
            reference: bookingId,
            category: "Handover",
            relatedUser: renter,
            relatedItem: booking.listing,
            createdAt: now.slice(0, 16).replace("T", " "),
            status: "Pending",
            priority: status === "Matches" ? "Normal" : "High",
            actionHref: "/admin/handover-return",
          };
          if (taskIndex >= 0) workTasks[taskIndex] = nextTask;
          else workTasks.unshift(nextTask);
          updated = true;
          return {
            handoverRecords: { ...state.handoverRecords, [bookingId]: nextRecord },
            workTasks,
            auditEvents: [...state.auditEvents, createAuditEvent(
              "Handover",
              status === "Matches" ? "Physical identity check matched" : "Physical identity mismatch reported",
              booking.owner,
              bookingId,
              status === "Matches"
                ? "Owner confirmed the physical face and original NID card matched; no NID digits or images were stored in the audit event."
                : "Owner halted handover after a physical identity mismatch; an admin alert was added to W5.1.",
              now,
            )],
          };
        });
        return updated;
      },
      setHandoverChecklistAnswer: (bookingId, itemId, answer) =>
        set((state) => {
          const booking = state.bookings.find((item) => item.id === bookingId);
          const record = state.handoverRecords[bookingId];
          if (
            !booking ||
            !isAuthorizedHandoverParty(state, booking) ||
            booking.status !== "Confirmed" ||
            booking.paymentStatus !== "Paid" ||
            !isHandoverDay(booking) ||
            !record ||
            record.faceCardStatus !== "Matches" ||
            record.ownerAgreedAt ||
            record.renterAgreedAt
          ) return state;
          const checklistItems = record.checklistItems.map((item) =>
            item.id === itemId
              ? answer === "Yes"
                ? { ...item, answer, issuePhoto: undefined, issueNote: undefined }
                : { ...item, answer }
              : item,
          );
          return {
            handoverRecords: {
              ...state.handoverRecords,
              [bookingId]: { ...record, checklistItems },
            },
          };
        }),
      updateHandoverIssue: (bookingId, itemId, field, value) =>
        set((state) => {
          const booking = state.bookings.find((item) => item.id === bookingId);
          const record = state.handoverRecords[bookingId];
          if (
            !booking ||
            !isAuthorizedHandoverParty(state, booking) ||
            booking.status !== "Confirmed" ||
            booking.paymentStatus !== "Paid" ||
            !isHandoverDay(booking) ||
            !record ||
            record.faceCardStatus !== "Matches" ||
            record.ownerAgreedAt ||
            record.renterAgreedAt
          ) return state;
          const checklistItems = record.checklistItems.map((item) =>
            item.id === itemId && item.answer === "No" ? { ...item, [field]: value } : item,
          );
          return {
            handoverRecords: {
              ...state.handoverRecords,
              [bookingId]: { ...record, checklistItems },
            },
          };
        }),
      setHandoverTestConfirmed: (bookingId, confirmed) =>
        set((state) => {
          const booking = state.bookings.find((item) => item.id === bookingId);
          const record = state.handoverRecords[bookingId];
          if (
            state.role !== "Renter" ||
            !booking ||
            booking.renterName !== state.verificationName ||
            booking.status !== "Confirmed" ||
            booking.paymentStatus !== "Paid" ||
            !isHandoverDay(booking) ||
            !record ||
            record.faceCardStatus !== "Matches" ||
            record.ownerAgreedAt ||
            record.renterAgreedAt
          ) return state;
          return {
            handoverRecords: {
              ...state.handoverRecords,
              [bookingId]: { ...record, renterTestConfirmed: confirmed },
            },
          };
        }),
      captureHandoverPhoto: (bookingId, slot, photo) =>
        set((state) => {
          const booking = state.bookings.find((item) => item.id === bookingId);
          const record = state.handoverRecords[bookingId];
          if (
            !booking ||
            !isAuthorizedHandoverParty(state, booking) ||
            booking.status !== "Confirmed" ||
            booking.paymentStatus !== "Paid" ||
            !isHandoverDay(booking) ||
            !record ||
            record.faceCardStatus !== "Matches" ||
            !record.photoSlots.includes(slot) ||
            record.ownerAgreedAt ||
            record.renterAgreedAt
          ) return state;
          return {
            handoverRecords: {
              ...state.handoverRecords,
              [bookingId]: {
                ...record,
                handoverPhotos: { ...record.handoverPhotos, [slot]: photo },
              },
            },
          };
        }),
      agreeToHandover: (bookingId) => {
        let agreed = false;
        set((state) => {
          const booking = state.bookings.find((item) => item.id === bookingId);
          const record = state.handoverRecords[bookingId];
          const allowedRole = state.role === "Owner"
            ? booking?.owner === "Karim Ahmed"
            : state.role === "Renter" && booking?.renterName === state.verificationName;
          const checksComplete = Boolean(record?.checklistItems.length) && Boolean(record?.checklistItems.every((item) =>
            item.answer === "Yes" ||
            (item.answer === "No" && Boolean(item.issuePhoto) && Boolean(item.issueNote?.trim())),
          ));
          const photosComplete = Boolean(record?.photoSlots.length) && Boolean(record?.photoSlots.every((slot) => Boolean(record.handoverPhotos[slot])));
          if (
            !allowedRole ||
            !booking ||
            booking.status !== "Confirmed" ||
            booking.paymentStatus !== "Paid" ||
            !isHandoverDay(booking) ||
            !record ||
            record.faceCardStatus !== "Matches" ||
            !record.renterTestConfirmed ||
            !checksComplete ||
            !photosComplete ||
            (state.role === "Owner" ? record.ownerAgreedAt : record.renterAgreedAt)
          ) return state;

          const now = new Date().toISOString();
          const roleField = state.role === "Owner" ? "ownerAgreedAt" : "renterAgreedAt";
          const nextRecord: HandoverRecord = { ...record, [roleField]: now };
          const bothAgreed = Boolean(nextRecord.ownerAgreedAt && nextRecord.renterAgreedAt);
          const handoverRecords = { ...state.handoverRecords };
          const bookings = state.bookings.map((item) =>
            item.id === bookingId && bothAgreed
              ? { ...item, status: "Active rental" as const, activeRentalStartedAt: now }
              : item,
          );
          const workTasks = state.workTasks.map((task) =>
            bothAgreed && task.category === "Handover" && task.reference === bookingId
              ? { ...task, status: "Completed" as const }
              : task,
          );
          if (bothAgreed && !record.logs.some((entry) => entry.type === "Custody transferred")) {
            const yesCount = record.checklistItems.filter((item) => item.answer === "Yes").length;
            const issueCount = record.checklistItems.filter((item) => item.answer === "No").length;
            const entry: HandoverLogEntry = {
              id: `custody-${bookingId}`,
              type: "Custody transferred",
              actor: `${booking.owner} and ${booking.renterName ?? "Renter"}`,
              at: now,
              giver: booking.owner,
              taker: booking.renterName ?? "Renter",
              areaPlace: booking.pickupAddress ?? booking.location,
              checkSummary: `${record.checklistItems.length} checks complete: ${yesCount} OK, ${issueCount} documented issue(s). Renter confirmed item testing; ${record.photoSlots.length} handover photo(s) recorded.`,
            };
            nextRecord.logs = [...record.logs, entry];
          }
          handoverRecords[bookingId] = bothAgreed ? { ...nextRecord, startedAt: now } : nextRecord;
          agreed = true;
          const auditEvents = bothAgreed
            ? [...state.auditEvents, createAuditEvent(
                "Handover",
                "Mutual handover completed",
                `${booking.owner} and ${booking.renterName ?? "Renter"}`,
                bookingId,
                `Custody transferred at ${booking.pickupAddress ?? booking.location}; ${record.checklistItems.length} condition checks and ${record.photoSlots.length} photo angles were recorded.`,
                now,
              )]
            : state.auditEvents;
          return { handoverRecords, bookings, workTasks, auditEvents };
        });
        return agreed;
      },
      startReturn: (bookingId, location, reportedAt) => {
        let started = false;
        set((state) => {
          const booking = state.bookings.find((item) => item.id === bookingId);
          const record = state.handoverRecords[bookingId];
          const reportedTimestamp = Date.parse(reportedAt);
          const now = new Date().toISOString();
          if (
            !booking ||
            state.role !== "Renter" ||
            !isAuthorizedHandoverParty(state, booking) ||
            booking.status !== "Active rental" ||
            booking.paymentStatus !== "Paid" ||
            !record?.startedAt ||
            record.returnStartedAt ||
            !location.trim() ||
            !Number.isFinite(reportedTimestamp) ||
            reportedTimestamp > Date.now() + 5 * 60 * 1000 ||
            reportedTimestamp < Date.parse(record.startedAt) - 60 * 1000
          ) return state;

          const late = isReturnLate(booking, reportedAt) ?? false;
          const returnChecklistItems = record.checklistItems.map((item) => ({
            id: item.id,
            label: item.label,
            answer: null,
          }));
          const summary = `Renter confirmed return at ${reportedAt}; system timing is ${late ? "late after the one-hour grace period" : "within the one-hour grace period"}.`;
          const log: HandoverLogEntry = {
            id: `return-started-${bookingId}`,
            type: "Return started",
            actor: booking.renterName ?? "Renter",
            at: now,
            giver: booking.renterName ?? "Renter",
            taker: booking.owner,
            areaPlace: location.trim(),
            checkSummary: summary,
            late,
          };
          const nextRecord: HandoverRecord = {
            ...record,
            returnStartedAt: now,
            returnReportedAt: reportedAt,
            returnLocation: location.trim(),
            returnLate: late,
            returnChecklistItems,
            returnPhotos: {},
            logs: [...record.logs, log],
          };
          const taskId = `return-${bookingId}`;
          const returnTask: WorkTask = {
            id: taskId,
            title: "Return awaiting owner inspection",
            reference: bookingId,
            category: "Return review",
            relatedUser: booking.renterName ?? "Renter",
            relatedItem: booking.listing,
            createdAt: now.slice(0, 16).replace("T", " "),
            status: "Pending",
            priority: "Normal",
            actionHref: "/admin/handover-return",
          };
          const workTasks = state.workTasks.some((task) => task.id === taskId)
            ? state.workTasks.map((task) => task.id === taskId ? returnTask : task)
            : [returnTask, ...state.workTasks];
          started = true;
          return {
            bookings: state.bookings.map((item) => item.id === bookingId ? { ...item, status: "Return pending" } : item),
            handoverRecords: { ...state.handoverRecords, [bookingId]: nextRecord },
            workTasks,
            auditEvents: [...state.auditEvents, createAuditEvent(
              "Return",
              "Renter started return",
              booking.renterName ?? "Renter",
              bookingId,
              summary,
              now,
            )],
          };
        });
        return started;
      },
      setReturnChecklistAnswer: (bookingId, itemId, answer) =>
        set((state) => {
          const booking = state.bookings.find((item) => item.id === bookingId);
          const record = state.handoverRecords[bookingId];
          if (
            state.role !== "Owner" ||
            !booking ||
            booking.owner !== "Karim Ahmed" ||
            booking.status !== "Return pending" ||
            !record?.returnStartedAt ||
            record.returnOutcome ||
            !record.returnChecklistItems
          ) return state;
          const returnChecklistItems = record.returnChecklistItems.map((item) =>
            item.id === itemId
              ? answer === "Yes"
                ? { ...item, answer, issuePhoto: undefined, issueNote: undefined }
                : { ...item, answer }
              : item,
          );
          return { handoverRecords: { ...state.handoverRecords, [bookingId]: { ...record, returnChecklistItems } } };
        }),
      updateReturnIssue: (bookingId, itemId, field, value) =>
        set((state) => {
          const booking = state.bookings.find((item) => item.id === bookingId);
          const record = state.handoverRecords[bookingId];
          if (
            state.role !== "Owner" ||
            !booking ||
            booking.owner !== "Karim Ahmed" ||
            booking.status !== "Return pending" ||
            !record?.returnStartedAt ||
            record.returnOutcome ||
            !record.returnChecklistItems
          ) return state;
          const returnChecklistItems = record.returnChecklistItems.map((item) =>
            item.id === itemId && item.answer === "No" ? { ...item, [field]: value } : item,
          );
          return { handoverRecords: { ...state.handoverRecords, [bookingId]: { ...record, returnChecklistItems } } };
        }),
      captureReturnPhoto: (bookingId, slot, photo) =>
        set((state) => {
          const booking = state.bookings.find((item) => item.id === bookingId);
          const record = state.handoverRecords[bookingId];
          if (
            state.role !== "Owner" ||
            !booking ||
            booking.owner !== "Karim Ahmed" ||
            booking.status !== "Return pending" ||
            !record?.returnStartedAt ||
            record.returnOutcome ||
            !record.photoSlots.includes(slot)
          ) return state;
          return {
            handoverRecords: {
              ...state.handoverRecords,
              [bookingId]: { ...record, returnPhotos: { ...record.returnPhotos, [slot]: photo } },
            },
          };
        }),
      recordReturnOutcome: (bookingId, outcome) => {
        let recorded = false;
        set((state) => {
          const booking = state.bookings.find((item) => item.id === bookingId);
          const record = state.handoverRecords[bookingId];
          const returnPhotosComplete = Boolean(record?.photoSlots.length) &&
            record.photoSlots.every((slot) => Boolean(record.returnPhotos?.[slot]));
          const allChecksPositive = Boolean(record?.returnChecklistItems?.every((item) => item.answer === "Yes"));
          if (
            state.role !== "Owner" ||
            !booking ||
            booking.owner !== "Karim Ahmed" ||
            booking.status !== "Return pending" ||
            !record?.returnStartedAt ||
            record.returnOutcome ||
            !isReturnChecklistComplete(record.returnChecklistItems) ||
            !returnPhotosComplete ||
            (outcome === "All fine" && (!allChecksPositive || record.returnLate))
          ) return state;

          const now = new Date().toISOString();
          const completed = outcome === "All fine";
          const entry: HandoverLogEntry = {
            id: `return-outcome-${bookingId}`,
            type: completed ? "Return completed" : "Return flagged",
            actor: booking.owner,
            at: now,
            giver: booking.renterName ?? "Renter",
            taker: booking.owner,
            areaPlace: record.returnLocation ?? booking.location,
            checkSummary: completed
              ? `All return checks passed and ${record.photoSlots.length} original photo angles were compared. Physical return was reported at ${record.returnReportedAt}.`
              : `Owner flagged return outcome: ${outcome}. ${record.returnLate ? "The system also recorded a late return after the one-hour grace period. " : ""}The deposit/settlement state remains unchanged pending phone-based admin review.`,
            returnOutcome: outcome,
            late: record.returnLate,
          };
          const nextRecord = {
            ...record,
            returnOutcome: outcome,
            returnOutcomeAt: now,
            logs: [...record.logs, entry],
          };
          const returnTaskId = `return-${bookingId}`;
          const workTasks = state.workTasks.map((task) => task.id === returnTaskId
            ? completed
              ? { ...task, title: "Return completed", status: "Completed" as const }
              : { ...task, title: `Review return: ${outcome}`, status: "Pending" as const, priority: "High" as const }
            : task);
          const settlementTaskIndex = workTasks.findIndex((task) =>
            task.category === "Financial settlement" && task.reference === bookingId && task.status !== "Completed",
          );
          if (completed && booking) {
            const settlementTask: WorkTask = {
              id: settlementTaskIndex >= 0 ? workTasks[settlementTaskIndex].id : `return-settlement-${bookingId}`,
              title: "Manual financial settlement pending",
              reference: bookingId,
              category: "Financial settlement",
              relatedUser: booking.owner,
              relatedItem: booking.listing,
              createdAt: now.slice(0, 16).replace("T", " "),
              status: "Pending",
              priority: "Normal",
              actionHref: "/admin/payments",
            };
            if (settlementTaskIndex >= 0) workTasks[settlementTaskIndex] = settlementTask;
            else workTasks.unshift(settlementTask);
          } else if (!state.workTasks.some((task) => task.id === returnTaskId)) {
            workTasks.unshift({
              id: returnTaskId,
              title: `Review return: ${outcome}`,
              reference: bookingId,
              category: "Return review",
              relatedUser: booking.renterName ?? "Renter",
              relatedItem: booking.listing,
              createdAt: now.slice(0, 16).replace("T", " "),
              status: "Pending",
              priority: "High",
              actionHref: "/admin/handover-return",
            });
          }
          recorded = true;
          return {
            bookings: completed
              ? state.bookings.map((item) => item.id === bookingId ? { ...item, status: "Completed" } : item)
              : state.bookings,
            handoverRecords: { ...state.handoverRecords, [bookingId]: nextRecord },
            workTasks,
            auditEvents: [...state.auditEvents, createAuditEvent(
              "Return",
              completed ? "Return completed · All fine" : `Return flagged · ${outcome}`,
              booking.owner,
              bookingId,
              entry.checkSummary,
              now,
            )],
          };
        });
        return recorded;
      },
    }),
    {
      name: "dhar-demo-state",
      storage: createJSONStorage(() => localStorage),
      merge: (persistedState, currentState) => {
        if (!persistedState || typeof persistedState !== "object") return currentState;
        const persisted = persistedState as Partial<RentalStore>;
        const workTasks = persisted.workTasks ?? currentState.workTasks;
        const knownTaskIds = new Set(workTasks.map((task) => task.id));
        return {
          ...currentState,
          ...persisted,
          handoverRecords: persisted.handoverRecords ?? currentState.handoverRecords,
          auditEvents: persisted.auditEvents ?? currentState.auditEvents,
          workTasks: [...workTasks, ...currentState.workTasks.filter((task) => !knownTaskIds.has(task.id))],
        };
      },
      partialize: (state) => ({
        role: state.role,
        bookings: state.bookings,
        payments: state.payments,
        paymentSimulationOutcome: state.paymentSimulationOutcome,
        paymentSimulationHeldFundsConfirmed: state.paymentSimulationHeldFundsConfirmed,
        smsMessages: state.smsMessages,
        workTasks: state.workTasks,
        listingSubmissions: state.listingSubmissions,
        publishedListings: state.publishedListings,
        handoverRecords: state.handoverRecords,
        auditEvents: state.auditEvents,
        phone: state.phone,
        verificationStatus: state.verificationStatus,
        verificationName: state.verificationName,
        maskedNid: state.maskedNid,
        nidDob: state.nidDob,
        consentAccepted: state.consentAccepted,
        nidFrontCaptured: state.nidFrontCaptured,
        nidBackCaptured: state.nidBackCaptured,
        selfieCaptured: state.selfieCaptured,
        submissionTimestamp: state.submissionTimestamp,
        verificationReason: state.verificationReason,
      }),
    },
  ),
);
