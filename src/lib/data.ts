export type Listing = {
  id: string;
  name: string;
  category: string;
  location: string;
  price: number;
  owner: string;
  rating: string;
  reviews: number;
  image: string;
  badge: string;
  brand?: string;
  model?: string;
  deposit?: number;
  estimatedValue?: number;
  description?: string;
  condition?: string;
  conditionNotes?: string;
  accessories?: string[];
  specifications?: string[];
  photos?: Array<{ slot: string; dataUrl: string }>;
};

export type Booking = {
  id: string;
  listing: string;
  owner: string;
  location: string;
  pickupPhone?: string;
  pickupAddress?: string;
  start: string;
  end: string;
  price: number;
  status:
    | "Confirmed"
    | "Awaiting pickup"
    | "Awaiting confirmation"
    | "Accepted"
    | "Payment pending"
    | "Active rental"
    | "Return pending"
    | "Rejected"
    | "Completed"
    | "Returned";
  paymentStatus: "Paid" | "Pending";
  image: string;
  itemId?: string;
  startDate?: string;
  endDate?: string;
  pickupTime?: string;
  returnTime?: string;
  rentalDays?: number;
  depositAmount?: number;
  platformFee?: number;
  totalAmountPayable?: number;
  rulesAcceptedAt?: string;
  renterName?: string;
  renterPhoto?: string;
  renterVerificationStatus?: "Pending" | "Verified" | "Rejected";
  purpose?: string;
  dailyRateSnapshot?: number;
  depositSnapshot?: number;
  totalAmountSnapshot?: number;
  priceLocked?: boolean;
  priceLockedAt?: string;
  decisionReason?: string;
  ownerAgreementReviewedAt?: string;
  renterAgreementReviewedAt?: string;
  ownerOtpCode?: string;
  renterOtpCode?: string;
  ownerOtpSentAt?: string;
  renterOtpSentAt?: string;
  ownerSignedAt?: string;
  renterSignedAt?: string;
  paymentDeadlineAt?: string;
  activeRentalStartedAt?: string;
};

export type PaymentProvider = "bKash" | "Nagad" | "Card hosted gateway";
export type PaymentSimulationOutcome = "success" | "pending" | "failed";
export type PaymentStatus =
  | "Payment successful"
  | "Payment pending"
  | "Payment failed"
  | "Payment cancelled"
  | "Payment verification required";

export type Payment = {
  id: string;
  bookingId: string;
  transactionReference: string;
  provider: PaymentProvider;
  amount: number;
  rentalAmount: number;
  depositAmount: number;
  platformFee: number;
  status: PaymentStatus;
  verificationResult?: "Verified" | "Verification failed" | "Pending";
  simulationOutcome: PaymentSimulationOutcome;
  providerConfirmsHold: boolean;
  heldFundsConfirmed: boolean;
  settlementStatus: "Pending manual settlement" | "Settled";
  refundStatus: "Not requested" | "Pending review" | "Processed";
  refundAmount?: number;
  createdAt: string;
  updatedAt: string;
};

export type HandoverChecklistAnswer = "Yes" | "No" | null;

export type HandoverChecklistItem = {
  id: string;
  label: string;
  answer: HandoverChecklistAnswer;
  issuePhoto?: string;
  issueNote?: string;
};

export type HandoverLogEntry = {
  id: string;
  type:
    | "Identity matched"
    | "Identity mismatch"
    | "Custody transferred"
    | "Return started"
    | "Return completed"
    | "Return flagged";
  actor: string;
  at: string;
  giver: string;
  taker: string;
  areaPlace: string;
  checkSummary: string;
  returnOutcome?: ReturnOutcome;
  late?: boolean;
};

export type ReturnOutcome = "All fine" | "New damage" | "Part missing" | "Late";

export type HandoverRecord = {
  bookingId: string;
  faceCardStatus: "Pending" | "Matches" | "Does not match";
  faceCardCheckedAt?: string;
  checklistItems: HandoverChecklistItem[];
  renterTestConfirmed: boolean;
  photoSlots: string[];
  handoverPhotos: Record<string, string>;
  ownerAgreedAt?: string;
  renterAgreedAt?: string;
  startedAt?: string;
  logs: HandoverLogEntry[];
  returnStartedAt?: string;
  returnReportedAt?: string;
  returnLocation?: string;
  returnLate?: boolean;
  returnChecklistItems?: HandoverChecklistItem[];
  returnPhotos?: Record<string, string>;
  returnOutcome?: ReturnOutcome;
  returnOutcomeAt?: string;
};

export type AuditEvent = {
  id: string;
  category: "Identity" | "Listing" | "Agreement" | "Payment" | "Handover" | "Return";
  event: string;
  actor: string;
  reference: string;
  summary: string;
  at: string;
};

export const listings: Listing[] = [
  {
    id: "sony-a7iii",
    name: "Sony A7 III + 50mm lens",
    category: "Cameras",
    location: "Mirpur, Dhaka",
    price: 1800,
    owner: "Karim Ahmed",
    rating: "4.9",
    reviews: 24,
    image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=85",
    badge: "Owner verified",
    deposit: 8000,
    estimatedValue: 145000,
    photos: [
      { slot: "Front view", dataUrl: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1400&q=88" },
      { slot: "Side view", dataUrl: "https://images.unsplash.com/photo-1510127034890-1e589a88b8f4?auto=format&fit=crop&w=1400&q=88" },
      { slot: "Important details", dataUrl: "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&w=1400&q=88" },
    ],
  },
  {
    id: "macbook-pro",
    name: "MacBook Pro 14″ · M2",
    category: "Laptops",
    location: "Dhanmondi, Dhaka",
    price: 2500,
    owner: "Nusrat Jahan",
    rating: "5.0",
    reviews: 18,
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=85",
    badge: "Owner verified",
    deposit: 12000,
    estimatedValue: 180000,
  },
  {
    id: "rode-wireless",
    name: "RØDE Wireless GO II",
    category: "Audio equipment",
    location: "Banani, Dhaka",
    price: 850,
    owner: "Tanvir Hasan",
    rating: "4.8",
    reviews: 12,
    image: "https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=900&q=85",
    badge: "Owner verified",
    deposit: 4000,
    estimatedValue: 42000,
  },
  {
    id: "epson-projector",
    name: "Epson Full HD Projector",
    category: "Projectors",
    location: "Uttara, Dhaka",
    price: 1500,
    owner: "Farzana Akter",
    rating: "4.9",
    reviews: 9,
    image: "https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=900&q=85",
    badge: "Owner verified",
    deposit: 6500,
    estimatedValue: 95000,
  },
  {
    id: "dewalt-drill",
    name: "DeWalt Cordless Drill Set",
    category: "Tools",
    location: "Mohammadpur, Dhaka",
    price: 600,
    owner: "Imran Hossain",
    rating: "4.7",
    reviews: 7,
    image: "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=900&q=85",
    badge: "Owner verified",
    deposit: 2500,
    estimatedValue: 22000,
  },
  {
    id: "dji-mini",
    name: "DJI Mini 3 Pro Fly More",
    category: "Cameras",
    location: "Gulshan, Dhaka",
    price: 2200,
    owner: "Sadia Rahman",
    rating: "5.0",
    reviews: 31,
    image: "https://images.unsplash.com/photo-1473968512647-3e447244af8f?auto=format&fit=crop&w=900&q=85",
    badge: "Owner verified",
    deposit: 10000,
    estimatedValue: 160000,
  },
];

export const seededBookings: Booking[] = [
  {
    id: "BK-24019",
    listing: "Sony A7 III + 50mm lens",
    owner: "Karim Ahmed",
    location: "Mirpur, Dhaka",
    pickupPhone: "+880 1712 345 428",
    pickupAddress: "Road 4, Mirpur-10, Dhaka",
    start: "3 January",
    end: "5 January",
    price: 5400,
    status: "Confirmed",
    paymentStatus: "Paid",
    image: listings[0].image,
    itemId: "sony-a7iii",
    startDate: "2027-01-03",
    endDate: "2027-01-05",
    rentalDays: 3,
    dailyRateSnapshot: 1800,
    depositSnapshot: 8000,
    depositAmount: 8000,
    platformFee: 0,
    totalAmountSnapshot: 13400,
    totalAmountPayable: 13400,
    priceLocked: true,
    priceLockedAt: "2026-12-30T11:05:00.000Z",
    renterName: "Rafi Ahmed",
    renterVerificationStatus: "Verified",
    ownerSignedAt: "2026-12-30T10:56:00.000Z",
    renterSignedAt: "2026-12-30T11:05:00.000Z",
  },
  {
    id: "BK-24003",
    listing: "DJI Mini 3 Pro Fly More",
    owner: "Sadia Rahman",
    location: "Gulshan, Dhaka",
    pickupPhone: "+880 1800 000 019",
    pickupAddress: "Gulshan, Dhaka · exact pickup point shared after payment",
    start: "28 December",
    end: "29 December",
    price: 4400,
    status: "Returned",
    paymentStatus: "Paid",
    image: listings[5].image,
    itemId: "dji-mini",
    startDate: "2026-12-28",
    endDate: "2026-12-29",
    rentalDays: 1,
    depositAmount: 10000,
    totalAmountPayable: 14400,
    totalAmountSnapshot: 14400,
    depositSnapshot: 10000,
    dailyRateSnapshot: 4400,
    priceLocked: true,
    renterName: "Rafi Ahmed",
    renterVerificationStatus: "Pending",
  },
];

export const seededPayments: Payment[] = [
  {
    id: "PM-BK-24019",
    bookingId: "BK-24019",
    transactionReference: "BKASH-DEMO-24019",
    provider: "bKash",
    amount: 13400,
    rentalAmount: 5400,
    depositAmount: 8000,
    platformFee: 0,
    status: "Payment successful",
    verificationResult: "Verified",
    simulationOutcome: "success",
    providerConfirmsHold: false,
    heldFundsConfirmed: false,
    settlementStatus: "Pending manual settlement",
    refundStatus: "Not requested",
    createdAt: "2026-12-30T11:10:00.000Z",
    updatedAt: "2026-12-30T11:11:00.000Z",
  },
  {
    id: "PM-BK-24003",
    bookingId: "BK-24003",
    transactionReference: "NAGAD-DEMO-24003",
    provider: "Nagad",
    amount: 14400,
    rentalAmount: 4400,
    depositAmount: 10000,
    platformFee: 0,
    status: "Payment successful",
    verificationResult: "Verified",
    simulationOutcome: "success",
    providerConfirmsHold: false,
    heldFundsConfirmed: false,
    settlementStatus: "Pending manual settlement",
    refundStatus: "Pending review",
    refundAmount: 10000,
    createdAt: "2026-12-28T08:30:00.000Z",
    updatedAt: "2026-12-30T05:00:00.000Z",
  },
];
