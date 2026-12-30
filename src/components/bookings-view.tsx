"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { CalendarDays, ChevronRight, MapPin, UserRound } from "lucide-react";
import { formatTaka } from "@/lib/format";
import { useRentalStore } from "@/lib/store";
import type { Booking } from "@/lib/data";

const tabs = ["All", "Pending", "Accepted", "Payment pending", "Active rental", "Return pending", "Completed", "Rejected"] as const;
type BookingTab = (typeof tabs)[number];
const subscribeToHydration = () => () => {};

function bucketFor(booking: Booking): BookingTab {
  if (booking.status === "Awaiting confirmation") return "Pending";
  if (booking.status === "Accepted") return "Accepted";
  if (booking.status === "Payment pending") return "Payment pending";
  if (booking.status === "Active rental" || booking.status === "Awaiting pickup") return "Active rental";
  if (booking.status === "Return pending") return "Return pending";
  if (booking.status === "Completed" || booking.status === "Returned") return "Completed";
  if (booking.status === "Rejected") return "Rejected";
  if (booking.status === "Confirmed") return "Accepted";
  return booking.paymentStatus === "Pending" ? "Payment pending" : "Completed";
}

function statusCopy(booking: Booking) {
  switch (bucketFor(booking)) {
    case "Pending": return "অনুরোধ অপেক্ষমাণ";
    case "Accepted": return "মালিক গ্রহণ করেছেন";
    case "Payment pending": return "পেমেন্ট অপেক্ষমাণ";
    case "Active rental": return "ভাড়া চলছে";
    case "Return pending": return "ফেরত পর্যালোচনা";
    case "Completed": return "সম্পন্ন";
    case "Rejected": return "অনুরোধ প্রত্যাখ্যাত";
    default: return "সব বুকিং";
  }
}

export function BookingsView() {
  const bookings = useRentalStore((state) => state.bookings);
  const role = useRentalStore((state) => state.role);
  const renterName = useRentalStore((state) => state.verificationName);
  const [activeTab, setActiveTab] = useState<BookingTab>("All");
  const mounted = useSyncExternalStore(subscribeToHydration, () => true, () => false);
  const scopedBookings = useMemo(
    () => bookings.filter((booking) =>
      role === "Owner"
        ? booking.owner === "Karim Ahmed"
        : role === "Renter"
          ? booking.renterName === renterName
          : true,
    ),
    [bookings, renterName, role],
  );
  const visibleBookings = useMemo(
    () => scopedBookings.filter((booking) => activeTab === "All" || bucketFor(booking) === activeTab),
    [activeTab, scopedBookings],
  );

  if (!mounted) {
    return <main className="page-wrap inner-page booking-hub"><div className="page-heading"><span className="eyebrow">আপনার সরঞ্জাম ভাড়া</span><h1>আমার বুকিং</h1><p>বুকিংয়ের তথ্য লোড হচ্ছে…</p></div></main>;
  }

  return (
    <main className="page-wrap inner-page booking-hub">
      <div className="page-heading"><span className="eyebrow">আপনার সরঞ্জাম ভাড়া</span><h1>আমার বুকিং</h1><p>অনুরোধ, সম্মতি, চুক্তি ও ফেরত—প্রতিটি ধাপের স্বচ্ছ আপডেট।</p></div>
      <div className="booking-filter-tabs" role="tablist" aria-label="Filter bookings">
        {tabs.map((tab) => {
          const count = tab === "All" ? scopedBookings.length : scopedBookings.filter((booking) => bucketFor(booking) === tab).length;
          return <button key={tab} type="button" role="tab" aria-selected={activeTab === tab} className={activeTab === tab ? "booking-filter-tab active" : "booking-filter-tab"} onClick={() => setActiveTab(tab)}>{tab}<span>{count}</span></button>;
        })}
      </div>
      {visibleBookings.length ? (
        <div className="booking-hub-list">
          {visibleBookings.map((booking) => {
            const counterpart = role === "Owner" ? booking.renterName ?? "Rafi Ahmed" : booking.owner;
            const counterpartLabel = role === "Owner" ? "Renter" : "Owner";
            const total = booking.totalAmountSnapshot ?? booking.totalAmountPayable ?? booking.price + (booking.depositAmount ?? 0);
            return (
              <article className="booking-hub-card" key={booking.id}>
                <div className="booking-hub-photo" style={{ backgroundImage: `url("${booking.image}")` }} role="img" aria-label={booking.listing} />
                <div className="booking-hub-main">
                  <div className="booking-hub-title"><div><span className="booking-number">{booking.id}</span><h2>{booking.listing}</h2></div><span className={`booking-status-badge ${bucketFor(booking).toLowerCase().replaceAll(" ", "-")}`}>{statusCopy(booking)}</span></div>
                  <div className="booking-hub-meta"><span><UserRound size={14} />{counterpartLabel}: {counterpart}</span><span><CalendarDays size={14} />{booking.start} – {booking.end}</span><span><MapPin size={14} />{booking.location}</span></div>
                  <div className="booking-hub-footer"><span className="booking-hub-total">Total BDT <strong>{formatTaka(total)}</strong></span><Link href={`/bookings/${booking.id}`} className="booking-detail-link">View Details <ChevronRight size={15} /></Link></div>
                </div>
              </article>
            );
          })}
        </div>
      ) : <div className="booking-empty-state"><CalendarDays size={22} /><h2>No {activeTab.toLowerCase()} bookings</h2><p>এই ফিল্টারে কোনো বুকিং নেই। অন্য স্ট্যাটাস নির্বাচন করুন।</p><Link href="/explore" className="button button-outline">Explore Rentals <ChevronRight size={15} /></Link></div>}
    </main>
  );
}
