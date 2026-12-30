"use client";

import { useRentalStore } from "@/lib/store";
import { formatTaka } from "@/lib/format";
import { CalendarDays, MapPin, ShieldCheck } from "lucide-react";
import { VerificationBadge } from "@/components/verification-badge";

export function BookingsView() {
  const bookings = useRentalStore((state) => state.bookings);
  const verificationStatus = useRentalStore((state) => state.verificationStatus);
  return (
    <main className="page-wrap inner-page">
      <div className="page-heading"><span className="eyebrow">আপনার সরঞ্জাম ভাড়া</span><h1>আমার বুকিং</h1><p>বুকিং থেকে ফেরত—প্রতিটি ধাপের স্বচ্ছ আপডেট।</p></div>
      <div className="booking-tabs"><button className="booking-tab active">সব বুকিং <span>{bookings.length}</span></button><button className="booking-tab">আসন্ন</button><button className="booking-tab">সম্পন্ন</button></div>
      <div className="booking-list">{bookings.map((booking) => <article className="booking-card" key={booking.id}>
        <div className="booking-image" style={{ backgroundImage: `url("${booking.image}")` }} role="img" aria-label={booking.listing} />
        <div className="booking-info"><div className="booking-title-row"><div><span className="booking-number">{booking.id}</span><h2>{booking.listing}</h2></div>                <span className={`booking-status ${booking.status === "Returned" ? "complete" : booking.status === "Awaiting confirmation" ? "awaiting" : ""}`}>{booking.status === "Returned" ? "ফেরত সম্পন্ন" : booking.status === "Awaiting confirmation" ? "অনুরোধ পাঠানো" : "নিশ্চিত"}</span></div><p><CalendarDays size={15} /> {booking.start} — {booking.end}</p><p><MapPin size={15} /> {booking.location} · মালিক {booking.owner}</p><div className="booking-renter-badge"><VerificationBadge status={verificationStatus} compact /></div><div className="booking-bottom"><span>মোট ভাড়া <strong>{formatTaka(booking.price)}</strong></span><span className={booking.paymentStatus === "Paid" ? "payment-confirmed" : "payment-pending"}><ShieldCheck size={15} /> {booking.paymentStatus === "Paid" ? "পেমেন্ট নিশ্চিত" : "পেমেন্ট বাকি"}</span></div></div>
      </article>)}</div>
      <div className="policy-note"><ShieldCheck size={17} /><span>পিকআপ-অনলি বুকিং। সর্বোচ্চ ভাড়ার সময় ৭ দিন; হস্তান্তরের সময় মালিকের সঙ্গে ফোনে নিশ্চিত করুন।</span></div>
    </main>
  );
}
