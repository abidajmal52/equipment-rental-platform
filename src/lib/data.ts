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
  },
  {
    id: "BK-24003",
    listing: "DJI Mini 3 Pro Fly More",
    owner: "Sadia Rahman",
    location: "Gulshan, Dhaka",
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
    renterName: "Rafi Ahmed",
    renterVerificationStatus: "Pending",
  },
];
