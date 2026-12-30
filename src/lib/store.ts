"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { seededBookings, type Booking, type Listing } from "@/lib/data";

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
  smsMessages: SmsMessage[];
  smsInboxOpen: boolean;
  workTasks: WorkTask[];
  listingSubmissions: ListingSubmission[];
  publishedListings: Listing[];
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
  setRole: (role: DemoRole) => void;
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
};

const seedTasks: WorkTask[] = [
  { id: "1", title: "NID verification review", reference: "ID-0842", category: "Identity verification", relatedUser: "Mahmud Hasan", relatedItem: "Bangladesh NID + live selfie", createdAt: "2026-12-30 09:42", status: "Pending", priority: "High", actionHref: "/admin/identity-verification" },
  { id: "2", title: "Approve new Canon EOS R6 listing", reference: "LS-0219", category: "Listing approval", relatedUser: "Mahmud Hasan", relatedItem: "Canon EOS R6 Mark II", createdAt: "2026-12-30 10:18", status: "Pending", priority: "Normal", actionHref: "/admin/listing-reviews" },
  { id: "3", title: "New Sony rental request", reference: "BK-24019", category: "Rental request", relatedUser: "Rafi Ahmed", relatedItem: "Sony A7 III + 50mm lens", createdAt: "2026-12-30 11:05", status: "Pending", priority: "High", actionHref: "/admin/bookings" },
  { id: "4", title: "Rental agreement awaiting signature", reference: "AG-0088", category: "Agreement", relatedUser: "Rafi Ahmed", relatedItem: "Sony A7 III + 50mm lens", createdAt: "2026-12-30 11:28", status: "In progress", priority: "High", actionHref: "/admin/bookings" },
  { id: "5", title: "Verify booking payment", reference: "PM-24118", category: "Payment verification", relatedUser: "Nusrat Jahan", relatedItem: "MacBook Pro 14″ · M2", createdAt: "2026-12-30 12:10", status: "Pending", priority: "Normal", actionHref: "/admin/payments" },
  { id: "6", title: "Prepare handover checklist", reference: "BK-24018", category: "Handover", relatedUser: "Nusrat Jahan", relatedItem: "MacBook Pro 14″ · M2", createdAt: "2026-12-30 12:35", status: "Pending", priority: "Normal", actionHref: "/admin/handover-return" },
  { id: "7", title: "Review returned RØDE microphone", reference: "BK-24017", category: "Return review", relatedUser: "Tanvir Hasan", relatedItem: "RØDE Wireless GO II", createdAt: "2026-12-30 13:02", status: "Pending", priority: "High", actionHref: "/admin/handover-return" },
  { id: "8", title: "Manual owner payout review", reference: "PY-0118", category: "Financial settlement", relatedUser: "Karim Ahmed", relatedItem: "Sony A7 III rentals", createdAt: "2026-12-30 13:40", status: "Pending", priority: "Normal", actionHref: "/admin/payments" },
  { id: "9", title: "Identity verification completed", reference: "ID-0839", category: "Identity verification", relatedUser: "Sadia Rahman", relatedItem: "Bangladesh NID + live selfie", createdAt: "2026-12-29 16:20", status: "Completed", priority: "Normal", actionHref: "/admin/identity-verification" },
];

const seedSms: SmsMessage[] = [
  { id: "sms-1", event: "login-otp", recipient: "+880 1712 345 428", title: "লগইন OTP", message: "লগইন নিশ্চিত করতে এই কোডটি ব্যবহার করুন: 482196। কোডটি কাউকে দেবেন না।", otp: "482196", status: "Sent", createdAt: "আজ, সকাল ১০:২০" },
  { id: "sms-2", event: "payment-update", recipient: "+880 1712 345 428", title: "পেমেন্ট আপডেট", message: "BK-24019-এর পেমেন্ট রেকর্ড পর্যালোচনায় আছে। যাচাই হলে বুকিং নিশ্চিত হবে।", status: "Sent", createdAt: "আজ, সকাল ৯:48" },
];

export const useRentalStore = create<RentalStore>()(
  persist(
    (set, get) => ({
      role: "Guest",
      bookings: seededBookings,
      smsMessages: seedSms,
      smsInboxOpen: false,
      workTasks: seedTasks,
      listingSubmissions: [],
      publishedListings: [],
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
        set({ verificationStatus: status, verificationReason: reason }),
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
                ? { ...signedBooking, status: "Payment pending" }
                : signedBooking;
            }),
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
          return { listingSubmissions, workTasks, publishedListings };
        }),
    }),
    {
      name: "dhar-demo-state",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        role: state.role,
        bookings: state.bookings,
        smsMessages: state.smsMessages,
        workTasks: state.workTasks,
        listingSubmissions: state.listingSubmissions,
        publishedListings: state.publishedListings,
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
