"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft, ArrowRight, BadgeCheck, CalendarDays, Check, Clock3,
  FileText, LockKeyhole, MapPin, ShieldAlert, UserRound, X,
} from "lucide-react";
import { formatTaka } from "@/lib/format";
import { useRentalStore } from "@/lib/store";
import { VerificationBadge } from "@/components/verification-badge";
import { PaymentHoldStatus, PaymentStatusBadge } from "@/components/payment-ui";
import type { Booking } from "@/lib/data";

const subscribeToHydration = () => () => {};

function bookingStatus(booking: Booking) {
  if (booking.status === "Awaiting confirmation") return "Pending owner decision";
  if (booking.status === "Accepted") return "Accepted · Agreement pending";
  if (booking.status === "Payment pending") return "Payment pending";
  if (booking.status === "Active rental" || booking.status === "Awaiting pickup") return "Active rental";
  if (booking.status === "Return pending") return "Return pending";
  if (booking.status === "Rejected") return "Request rejected";
  if (booking.status === "Returned" || booking.status === "Completed") return "Completed";
  return booking.status;
}

function timeStamp(value?: string) {
  return value
    ? new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value))
    : "অপেক্ষমাণ";
}

function PaymentWindow({ booking, paymentStatus }: { booking: Booking; paymentStatus?: string }) {
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const deadline = booking.paymentDeadlineAt;
  useEffect(() => {
    if (!deadline) return;
    const update = () => setSecondsLeft(Math.max(0, Math.floor((Date.parse(deadline) - Date.now()) / 1000)));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [deadline]);

  if (!deadline) return null;
  const expired = secondsLeft === 0;
  const hours = secondsLeft === null ? "--" : String(Math.floor(secondsLeft / 3600)).padStart(2, "0");
  const minutes = secondsLeft === null ? "--" : String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, "0");
  const seconds = secondsLeft === null ? "--" : String(secondsLeft % 60).padStart(2, "0");
  const paymentInProgress = paymentStatus === "Payment pending" || paymentStatus === "Payment verification required";
  const paymentFailed = paymentStatus === "Payment failed" || paymentStatus === "Payment cancelled";

  return (
    <div className={`payment-window-card${expired ? " expired" : ""}`}>
      <div><span className="eyebrow">C4.8 · Booking payment window</span><strong>{expired ? "Payment window expired" : `${hours}:${minutes}:${seconds}`}</strong><p>Pay within 2 hours of both OTP signatures to confirm this booking.</p></div>
      {expired
        ? <span className="payment-window-expired">Contact support to request a new payment window.</span>
        : paymentInProgress
          ? <Link className="button button-outline" href={`/bookings/${booking.id}/payment-status`}>View payment status</Link>
          : <Link className="button button-primary" href={`/bookings/${booking.id}/pay`}>{paymentFailed ? "Retry payment" : "Pay to Confirm Booking"} <ArrowRight size={15} /></Link>}
    </div>
  );
}

export function BookingDetailView({ bookingId }: { bookingId: string }) {
  const bookings = useRentalStore((state) => state.bookings);
  const payments = useRentalStore((state) => state.payments);
  const handoverRecords = useRentalStore((state) => state.handoverRecords);
  const role = useRentalStore((state) => state.role);
  const respondToBooking = useRentalStore((state) => state.respondToBooking);
  const addTask = useRentalStore((state) => state.addTask);
  const resolveTask = useRentalStore((state) => state.resolveTask);
  const addSmsMessage = useRentalStore((state) => state.addSmsMessage);
  const updateSmsStatus = useRentalStore((state) => state.updateSmsStatus);
  const setSmsInboxOpen = useRentalStore((state) => state.setSmsInboxOpen);
  const ensurePaymentDeadline = useRentalStore((state) => state.ensurePaymentDeadline);
  const renterName = useRentalStore((state) => state.verificationName);
  const mounted = useSyncExternalStore(subscribeToHydration, () => true, () => false);
  const booking = bookings.find((item) => item.id === bookingId);
  const [acceptOpen, setAcceptOpen] = useState(false);
  const [refuseOpen, setRefuseOpen] = useState(false);
  const [refusalReason, setRefusalReason] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    if (booking?.ownerSignedAt && booking.renterSignedAt && !booking.paymentDeadlineAt) ensurePaymentDeadline(booking.id);
  }, [booking?.id, booking?.ownerSignedAt, booking?.paymentDeadlineAt, booking?.renterSignedAt, ensurePaymentDeadline]);

  if (!booking && !mounted) {
    return <main className="page-wrap inner-page"><p>বুকিংয়ের তথ্য লোড হচ্ছে…</p></main>;
  }

  if (!booking) {
    return <main className="page-wrap inner-page narrow-page"><section className="booking-not-found"><h1>Booking not found</h1><p>এই বুকিংটি পাওয়া যায়নি অথবা অন্য ব্রাউজার সেশনে তৈরি হয়েছে।</p><Link href="/bookings" className="button button-outline"><ArrowLeft size={15} /> My Bookings</Link></section></main>;
  }
  const activeBooking = booking;
  const payment = payments.find((item) => item.bookingId === bookingId);
  const hasCustodyRecord = Boolean(handoverRecords[bookingId]);

  if (role === "Owner" && activeBooking.owner !== "Karim Ahmed") {
    return <main className="page-wrap inner-page narrow-page"><section className="booking-not-found"><LockKeyhole size={20} /><h1>Booking access restricted</h1><p>এই বুকিংটি আপনার Owner demo account-এর সঙ্গে মেলেনি।</p><Link href="/bookings" className="button button-outline">My Bookings</Link></section></main>;
  }
  if (role === "Renter" && activeBooking.renterName && activeBooking.renterName !== renterName) {
    return <main className="page-wrap inner-page narrow-page"><section className="booking-not-found"><LockKeyhole size={20} /><h1>Booking access restricted</h1><p>এই বুকিংটি আপনার Renter demo account-এর সঙ্গে মেলেনি।</p><Link href="/bookings" className="button button-outline">My Bookings</Link></section></main>;
  }

  const isOwner = role === "Owner";
  const ownerCanRespond = isOwner && booking.owner === "Karim Ahmed" && booking.status === "Awaiting confirmation";
  const total = booking.totalAmountSnapshot ?? booking.totalAmountPayable ?? booking.price + (booking.depositAmount ?? 0);
  const dailyRate = booking.dailyRateSnapshot ?? (booking.rentalDays ? booking.price / booking.rentalDays : booking.price);
  const deposit = booking.depositSnapshot ?? booking.depositAmount ?? 0;
  const agreementSigned = Boolean(booking.ownerSignedAt && booking.renterSignedAt);
  const agreementAvailable = booking.status === "Accepted" || booking.status === "Payment pending" || agreementSigned;

  function sendBookingSms(event: "booking-update" | "agreement", recipient: string, title: string, message: string) {
    const smsId = `sms-${event}-${activeBooking.id}-${crypto.randomUUID()}`;
    addSmsMessage({ id: smsId, event, recipient, title, message, status: "Sending", createdAt: "এইমাত্র" });
    setSmsInboxOpen(true);
    window.setTimeout(() => updateSmsStatus(smsId, "Sent"), 900);
  }

  function acceptRequest() {
    respondToBooking(activeBooking.id, "Accepted");
    resolveTask(activeBooking.id);
    addTask({
      id: `agreement-${activeBooking.id}`,
      title: "Rental agreement awaiting signatures",
      reference: activeBooking.id,
      category: "Agreement",
      relatedUser: activeBooking.renterName ?? renterName,
      relatedItem: activeBooking.listing,
      createdAt: new Date().toISOString().slice(0, 16).replace("T", " "),
      status: "Pending",
      priority: "High",
      actionHref: `/bookings/${activeBooking.id}/agreement`,
    });
    sendBookingSms(
      "booking-update",
      activeBooking.renterName ?? renterName,
      "ভাড়ার অনুরোধ গ্রহণ করা হয়েছে",
      `${activeBooking.owner} ${activeBooking.listing}-এর ${activeBooking.id} অনুরোধ গ্রহণ করেছেন। এখন দুই পক্ষের ডিজিটাল চুক্তি স্বাক্ষর করুন।`,
    );
    setAcceptOpen(false);
  }

  function refuseRequest() {
    if (!refusalReason.trim()) {
      setError("অনুরোধ প্রত্যাখ্যানের কারণ লিখুন।");
      return;
    }
    respondToBooking(activeBooking.id, "Rejected", refusalReason.trim());
    resolveTask(activeBooking.id);
    sendBookingSms(
      "booking-update",
      activeBooking.renterName ?? renterName,
      "ভাড়ার অনুরোধ প্রত্যাখ্যান করা হয়েছে",
      `${activeBooking.owner} ${activeBooking.listing}-এর ${activeBooking.id} অনুরোধ গ্রহণ করতে পারেননি। কারণ: ${refusalReason.trim()}`,
    );
    setRefuseOpen(false);
  }

  return (
    <main className="page-wrap inner-page booking-detail-page">
      <Link className="booking-back-link" href="/bookings"><ArrowLeft size={15} /> My Bookings</Link>
      <section className="booking-detail-hero">
        <div className="booking-detail-hero-copy">
          <span className="eyebrow">Booking reference · {booking.id}</span>
          <h1>{booking.status === "Awaiting confirmation" ? isOwner ? "New rental request" : "Rental request sent" : booking.listing}</h1>
          <p>{booking.status === "Awaiting confirmation" ? isOwner ? "রেন্টারের অনুরোধ, ভাড়া ও সময় পর্যালোচনা করে সিদ্ধান্ত দিন।" : "আপনার অনুরোধ মালিকের কাছে পাঠানো হয়েছে। সিদ্ধান্ত হলে SMS-এ জানানো হবে।" : "বুকিংয়ের সম্মতি, চুক্তি ও পেমেন্টের অবস্থা এখানে দেখুন।"}</p>
        </div>
        <span className={`booking-status-badge ${booking.status.toLowerCase().replaceAll(" ", "-")}`}>{bookingStatus(booking)}</span>
      </section>

      <div className="booking-detail-grid">
        <div className="booking-detail-main">
          <section className="booking-detail-card booking-item-card">
            <div className="booking-detail-item-photo" style={{ backgroundImage: `url("${booking.image}")` }} role="img" aria-label={booking.listing} />
            <div className="booking-detail-item-copy"><span className="eyebrow">Equipment</span><h2>{booking.listing}</h2><p><MapPin size={14} />{booking.location} · Pickup only</p><div className="booking-counterparty"><span className="booking-avatar">{isOwner ? (booking.renterName ?? renterName).charAt(0) : booking.owner.charAt(0)}</span><span><small>{isOwner ? "Renter" : "Owner"}</small><strong>{isOwner ? booking.renterName ?? renterName : booking.owner}</strong></span>{isOwner ? <VerificationBadge status={booking.renterVerificationStatus ?? "Pending"} compact /> : <VerificationBadge status="Verified" compact />}</div></div>
          </section>

          <section className="booking-detail-card booking-details-block">
            <div className="booking-section-title"><CalendarDays size={17} /><h2>Rental schedule</h2></div>
            <div className="booking-fact-grid"><div><span>Start date & pickup</span><strong>{booking.start} · {booking.pickupTime ?? "To be agreed"}</strong></div><div><span>Return date & time</span><strong>{booking.end} · {booking.returnTime ?? "To be agreed"}</strong></div><div><span>Booking purpose</span><strong>{booking.purpose ?? "Not provided"}</strong></div><div><span>Booking status</span><strong>{bookingStatus(booking)}</strong></div></div>
          </section>

          {isOwner && booking.status === "Awaiting confirmation" ? (
            <section className="booking-detail-card owner-renter-review">
              <div className="booking-section-title"><UserRound size={17} /><h2>Review renter</h2></div>
              <div className="renter-review-profile"><Image src={booking.renterPhoto ?? "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=160&h=160&q=80"} alt="" width={56} height={56} unoptimized /><div><strong>{booking.renterName ?? "Renter"}</strong><span>Rental purpose: {booking.purpose ?? "Not provided"}</span><VerificationBadge status={booking.renterVerificationStatus ?? "Pending"} compact /></div></div>
              <div className="nid-restriction-note"><LockKeyhole size={15} /><span>Renter verification status is shown here. NID images and full NID details are restricted to authorized admins and are not available to owners.</span></div>
              {ownerCanRespond ? <div className="owner-booking-actions"><button className="button button-primary" type="button" onClick={() => setAcceptOpen(true)}><Check size={15} /> Accept Request</button><button className="button button-danger-outline" type="button" onClick={() => { setError(""); setRefuseOpen(true); }}><X size={15} /> Refuse Request</button></div> : null}
            </section>
          ) : null}

          {booking.status === "Awaiting confirmation" && !isOwner ? (
            <section className="booking-detail-card request-confirmation-card"><span className="confirmation-icon"><Clock3 size={20} /></span><div><span className="eyebrow">C4.1 · Request confirmation</span><h2>Request sent to {booking.owner}</h2><p>মালিক গ্রহণ বা প্রত্যাখ্যান করলে আপনার SMS Inbox-এ আপডেট আসবে। এই তারিখগুলো অন্য অনুরোধের জন্য সাময়িকভাবে বন্ধ।</p></div></section>
          ) : null}

          {booking.status === "Rejected" ? <section className="booking-detail-card booking-rejection-note"><ShieldAlert size={18} /><div><h2>Request declined</h2><p>{booking.decisionReason || "মালিক অনুরোধটি গ্রহণ করতে পারেননি।"}</p></div></section> : null}

          {agreementAvailable ? (
            <section className="booking-detail-card agreement-next-step">
              <div className="booking-section-title"><FileText size={17} /><h2>Digital rental agreement</h2></div>
              <p>{agreementSigned ? "দুই পক্ষই OTP দিয়ে চুক্তি স্বাক্ষর করেছেন।" : "পেমেন্টের আগে মালিক ও রেন্টার—দুই পক্ষকেই চুক্তি পর্যালোচনা ও OTP দিয়ে স্বাক্ষর করতে হবে।"}</p>
              <div className="agreement-sign-progress"><span className={booking.ownerSignedAt ? "signed" : ""}>{booking.ownerSignedAt ? <Check size={13} /> : null}Owner {booking.ownerSignedAt ? "signed" : "signature pending"}</span><span className={booking.renterSignedAt ? "signed" : ""}>{booking.renterSignedAt ? <Check size={13} /> : null}Renter {booking.renterSignedAt ? "signed" : "signature pending"}</span></div>
              <Link className="button button-outline" href={`/bookings/${booking.id}/agreement`}>{agreementSigned ? "View signed agreement" : "Open & sign agreement"} <ArrowRight size={15} /></Link>
            </section>
          ) : null}

          {agreementSigned ? (
            <>
              <section className="booking-detail-card payment-unlock-card" id="payment-step">
                <div className="booking-section-title"><BadgeCheck size={17} /><h2>{booking.paymentStatus === "Paid" ? "Payment confirmed" : "Payment step unlocked"}</h2></div>
                <p>{booking.paymentStatus === "Paid" ? "Provider verification confirmed this payment. Review the transaction and settlement status below." : isOwner ? "Both agreement signatures are recorded. The renter has a 2-hour window to pay and confirm this booking." : "Both parties have signed. Choose a provider on the secure simulation page; screenshots or redirects never confirm payment."}</p>
                {payment ? <div className="booking-payment-mapping"><div><span>Payment ID</span><strong>{payment.id}</strong></div><div><span>Transaction reference</span><strong>{payment.transactionReference}</strong></div><div><span>{isOwner ? "Booking amount" : "Amount paid"}</span><strong>{formatTaka(payment.amount)}</strong></div><PaymentStatusBadge status={payment.status} /></div> : null}
              </section>
              {payment?.status === "Payment successful" ? <PaymentHoldStatus payment={payment} /> : null}
              {!isOwner && booking.paymentStatus !== "Paid" && booking.status === "Payment pending" ? <PaymentWindow booking={booking} paymentStatus={payment?.status} /> : null}
              {isOwner && booking.paymentStatus !== "Paid" && booking.status === "Payment pending" ? <section className="booking-detail-card payment-locked-card"><Clock3 size={16} /><span>Awaiting renter payment. Owner settlement remains manual and is reviewed after return.</span></section> : null}
            </>
          ) : (
            <section className="booking-detail-card payment-locked-card"><LockKeyhole size={16} /><span>Payment is locked until both parties complete OTP signing of the agreement.</span></section>
          )}
          {(role === "Owner" || role === "Renter") && booking.paymentStatus === "Paid" && (booking.status === "Confirmed" || hasCustodyRecord) && ["Confirmed", "Active rental", "Return pending", "Returned", "Completed"].includes(booking.status) ? (
            <section className="booking-detail-card handover-next-step">
              <div className="booking-section-title"><ShieldAlert size={17} /><h2>{booking.status === "Confirmed" ? "Pickup-day handover" : "Handover & custody record"}</h2></div>
              <p>{booking.status === "Confirmed" ? "On the scheduled pickup day, verify identity, document item condition and mutually agree before the rental starts." : "Open the role-restricted handover record. NID details are hidden after custody transfer or return."}</p>
              <Link className="button button-outline" href={`/bookings/${booking.id}/handover`}>{booking.status === "Confirmed" ? "Open handover checklist" : "View custody record"} <ArrowRight size={15} /></Link>
            </section>
          ) : null}
          {(role === "Owner" || role === "Renter") && booking.paymentStatus === "Paid" && (booking.status === "Active rental" || booking.status === "Return pending" || hasCustodyRecord) && ["Active rental", "Return pending", "Returned", "Completed"].includes(booking.status) ? (
            <section className="booking-detail-card return-next-step">
              <div className="booking-section-title"><Clock3 size={17} /><h2>{booking.status === "Active rental" ? isOwner ? "Return handoff" : "Start return" : booking.status === "Return pending" ? "Return inspection" : "Return record"}</h2></div>
              <p>{booking.status === "Active rental" ? isOwner ? "Renter স্থান ও সময় নিশ্চিত করলে একই condition checklist দিয়ে return review করুন।" : "ফেরতের স্থান ও সময় নিশ্চিত করুন; Owner handover-এর একই checklist ও photo angle দিয়ে যাচাই করবেন।" : booking.status === "Return pending" ? "Return inspection, outcome এবং immutable custody log দেখুন।" : "Completed booking-এর return record read-only হিসেবে দেখুন।"}</p>
              <Link className="button button-outline" href={`/bookings/${booking.id}/return`}>{booking.status === "Active rental" ? isOwner ? "Open return" : "Start Return" : "View return record"} <ArrowRight size={15} /></Link>
            </section>
          ) : null}
        </div>

        <aside className="booking-cost-aside">
          <section className="booking-detail-card locked-price-card">
            <div className="locked-price-heading"><div><span className="eyebrow">C2.8 · Price snapshot</span><h2>Agreed price</h2></div>{booking.priceLocked ? <span className="price-locked-badge"><LockKeyhole size={12} /> Agreed Price Locked</span> : null}</div>
            <div className="locked-price-lines"><div><span>Daily rent</span><strong>{formatTaka(dailyRate)}</strong></div><div><span>Rental days</span><strong>{booking.rentalDays ?? "—"}</strong></div><div><span>Rental total</span><strong>{formatTaka(booking.price)}</strong></div><div><span>Security deposit</span><strong>{formatTaka(deposit)}</strong></div><div><span>Platform fee</span><strong>{formatTaka(booking.platformFee ?? 0)}</strong></div><div className="locked-price-total"><span>Total amount</span><strong>{formatTaka(total)}</strong></div></div>
            {booking.priceLockedAt ? <small>Locked on {timeStamp(booking.priceLockedAt)}. Listing price changes will not change this booking.</small> : <small>এই অনুরোধের সময়কার দৈনিক ভাড়া ও জামানত বুকিংয়ে snapshot করা হয়েছে। মালিক গ্রহণ করলে agreed price lock হবে।</small>}
          </section>
          <section className="booking-detail-card booking-parties-card"><h2>Booking parties</h2><div><span>Owner</span><strong>{booking.owner}</strong></div><div><span>Renter</span><strong>{booking.renterName ?? "Rafi Ahmed"}</strong></div><div><span>Pickup area</span><strong>{booking.location}</strong></div>{booking.paymentStatus === "Paid" ? <div className="booking-unlocked-contact"><strong>Pickup contact unlocked</strong><span>{booking.pickupPhone ?? "Confirm pickup contact with the owner"}</span><span>{booking.pickupAddress ?? booking.location}</span></div> : <p><LockKeyhole size={13} /> Contact details unlock only when payment is confirmed as Paid.</p>}</section>
        </aside>
      </div>

      {acceptOpen ? (
        <div className="booking-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setAcceptOpen(false); }}>
          <section className="booking-action-modal" role="dialog" aria-modal="true" aria-labelledby="accept-booking-heading">
            <button className="booking-modal-close" type="button" onClick={() => setAcceptOpen(false)} aria-label="Close"><X size={17} /></button>
            <span className="eyebrow">Owner decision</span><h2 id="accept-booking-heading">Accept this request?</h2><p>আপনি {booking.listing}-এর {booking.start} – {booking.end} তারিখের অনুরোধ গ্রহণ করবেন। এই অনুরোধের ভাড়া ও জামানত lock হবে; দুই পক্ষকে এরপর OTP দিয়ে চুক্তি স্বাক্ষর করতে হবে।</p>
            <div className="booking-modal-actions"><button className="button button-outline" type="button" onClick={() => setAcceptOpen(false)}>Review again</button><button className="button button-primary" type="button" onClick={acceptRequest}>Confirm acceptance</button></div>
          </section>
        </div>
      ) : null}
      {refuseOpen ? (
        <div className="booking-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setRefuseOpen(false); }}>
          <section className="booking-action-modal" role="dialog" aria-modal="true" aria-labelledby="refuse-booking-heading">
            <button className="booking-modal-close" type="button" onClick={() => setRefuseOpen(false)} aria-label="Close"><X size={17} /></button>
            <span className="eyebrow">Owner decision</span><h2 id="refuse-booking-heading">Refuse this request?</h2><p>রেন্টারকে আপনার সিদ্ধান্ত ও কারণ SMS-এ জানানো হবে। অনুরোধের তারিখগুলো আবার উপলভ্য হবে।</p>
            <label><span>Reason for refusal</span><textarea rows={3} value={refusalReason} onChange={(event) => setRefusalReason(event.target.value)} placeholder="রেন্টারকে জানান কেন অনুরোধটি নেওয়া যাচ্ছে না" /></label>
            {error ? <p className="booking-action-error">{error}</p> : null}
            <div className="booking-modal-actions"><button className="button button-outline" type="button" onClick={() => setRefuseOpen(false)}>Keep request</button><button className="button button-danger" type="button" disabled={!refusalReason.trim()} onClick={refuseRequest}>Confirm refusal</button></div>
          </section>
        </div>
      ) : null}
    </main>
  );
}
