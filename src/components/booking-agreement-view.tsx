"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, LockKeyhole, Printer, ShieldCheck } from "lucide-react";
import { formatTaka } from "@/lib/format";
import { useRentalStore } from "@/lib/store";
import type { Booking } from "@/lib/data";

const AGREEMENT_VERSION = "Dhar Q1 Rental Agreement · v1.0";
const subscribeToHydration = () => () => {};

function dateTime(value?: string) {
  return value
    ? new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value))
    : "অপেক্ষমাণ";
}

function AgreementSignerPanel({ booking, signer }: { booking: Booking; signer: "owner" | "renter" }) {
  const markAgreementReviewed = useRentalStore((state) => state.markAgreementReviewed);
  const setAgreementOtp = useRentalStore((state) => state.setAgreementOtp);
  const verifyAgreementOtp = useRentalStore((state) => state.verifyAgreementOtp);
  const resolveTask = useRentalStore((state) => state.resolveTask);
  const addSmsMessage = useRentalStore((state) => state.addSmsMessage);
  const updateSmsStatus = useRentalStore((state) => state.updateSmsStatus);
  const setSmsInboxOpen = useRentalStore((state) => state.setSmsInboxOpen);
  const [reviewed, setReviewed] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [error, setError] = useState("");
  const signedAt = signer === "owner" ? booking.ownerSignedAt : booking.renterSignedAt;
  const hasSentOtp = signer === "owner" ? booking.ownerOtpSentAt : booking.renterOtpSentAt;

  function requestOtp() {
    if (!reviewed || !accepted || signedAt) return;
    const code = String(Math.floor(100000 + Math.random() * 900000));
    const sentAt = new Date().toISOString();
    setAgreementOtp(booking.id, signer, code, sentAt);
    markAgreementReviewed(booking.id, signer);
    const otherParty = signer === "owner" ? booking.renterName ?? "Rafi Ahmed" : booking.owner;
    const recipient = signer === "owner" ? `Owner · ${booking.owner}` : `Renter · ${booking.renterName ?? "Rafi Ahmed"}`;
    const smsId = `sms-agreement-${booking.id}-${signer}-${Date.now()}`;
    addSmsMessage({
      id: smsId,
      event: "agreement",
      recipient,
      title: "ভাড়া চুক্তির OTP",
      message: `${otherParty}-এর সঙ্গে ${booking.id} চুক্তি স্বাক্ষর করতে এই OTP ব্যবহার করুন। কোড কাউকে দেবেন না।`,
      otp: code,
      status: "Sending",
      createdAt: "এইমাত্র",
    });
    setSmsInboxOpen(true);
    setOtpSent(true);
    window.setTimeout(() => updateSmsStatus(smsId, "Sent"), 900);
  }

  function completeSigning() {
    if (otp.length !== 6) {
      setError("৬-সংখ্যার OTP লিখুন।");
      return;
    }
    const valid = verifyAgreementOtp(booking.id, signer, otp, new Date().toISOString());
    if (!valid) {
      setError("OTP সঠিক নয় বা মেয়াদোত্তীর্ণ। SMS Inbox থেকে সর্বশেষ কোডটি ব্যবহার করুন।");
      return;
    }
    if (signer === "owner" ? booking.renterSignedAt : booking.ownerSignedAt) {
      resolveTask(`agreement-${booking.id}`);
    }
    setError("");
  }

  if (signedAt) {
    return <div className="agreement-signed-panel"><span><Check size={17} /></span><div><strong>{signer === "owner" ? "Owner signature recorded" : "Renter signature recorded"}</strong><small>{dateTime(signedAt)} · OTP verified · Read-only record</small></div></div>;
  }

  if (booking.status !== "Accepted") {
    return <div className="agreement-sign-prompt"><LockKeyhole size={16} /><span>{booking.status === "Awaiting confirmation" ? "Owner acceptance is required before agreement signing." : "Agreement signing is unavailable for this booking."}</span></div>;
  }

  return (
    <section className="agreement-signing-panel">
      <span className="eyebrow">{signer === "owner" ? "Owner signature" : "Renter signature"}</span>
      <h2>{signer === "owner" ? "Owner: review & sign" : "Renter: review & sign"}</h2>
      <label className="agreement-check-row"><input type="checkbox" checked={reviewed} onChange={(event) => setReviewed(event.target.checked)} /><span>আমি সম্পূর্ণ চুক্তিটি খুলে পর্যালোচনা করেছি।</span></label>
      <label className="agreement-check-row"><input type="checkbox" checked={accepted} onChange={(event) => setAccepted(event.target.checked)} /><span>আমি এই চুক্তির শর্তাবলিতে সম্মত এবং OTP দিয়ে স্বাক্ষর করতে চাই।</span></label>
      {!otpSent && !hasSentOtp ? <button className="button button-primary" type="button" disabled={!reviewed || !accepted} onClick={requestOtp}>Send signing OTP <ShieldCheck size={15} /></button> : null}
      {otpSent || hasSentOtp ? (
        <div className="agreement-otp-entry">
          <p>SMS Inbox-এ পাঠানো ৬-সংখ্যার OTP লিখুন। OTP দিয়ে স্বাক্ষর নিশ্চিত হবে।</p>
          <label><span>6-digit agreement OTP</span><input value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="••••••" /></label>
          <button className="button button-primary" type="button" disabled={otp.length !== 6} onClick={completeSigning}>Verify OTP & Sign <Check size={15} /></button>
        </div>
      ) : null}
      {error ? <p className="agreement-error" role="alert">{error}</p> : null}
      {hasSentOtp ? <small className="agreement-otp-sent">Latest signing OTP sent · {dateTime(hasSentOtp)}</small> : null}
    </section>
  );
}

export function BookingAgreementView({ bookingId }: { bookingId: string }) {
  const router = useRouter();
  const bookings = useRentalStore((state) => state.bookings);
  const role = useRentalStore((state) => state.role);
  const renterName = useRentalStore((state) => state.verificationName);
  const mounted = useSyncExternalStore(subscribeToHydration, () => true, () => false);
  const booking = bookings.find((item) => item.id === bookingId);

  if (!booking && !mounted) {
    return <main className="page-wrap inner-page"><p>চুক্তির তথ্য লোড হচ্ছে…</p></main>;
  }

  if (!booking) {
    return <main className="page-wrap inner-page narrow-page"><section className="booking-not-found"><h1>Booking not found</h1><Link href="/bookings">My Bookings</Link></section></main>;
  }
  if (role === "Owner" && booking.owner !== "Karim Ahmed") {
    return <main className="page-wrap inner-page narrow-page"><section className="booking-not-found"><h1>Agreement access restricted</h1><p>এই চুক্তিটি আপনার Owner demo account-এর সঙ্গে মেলেনি।</p><Link href="/bookings">My Bookings</Link></section></main>;
  }
  if (role === "Renter" && booking.renterName && booking.renterName !== renterName) {
    return <main className="page-wrap inner-page narrow-page"><section className="booking-not-found"><h1>Agreement access restricted</h1><p>এই চুক্তিটি আপনার Renter demo account-এর সঙ্গে মেলেনি।</p><Link href="/bookings">My Bookings</Link></section></main>;
  }

  const signer = role === "Owner" && booking.owner === "Karim Ahmed"
    ? "owner"
    : role === "Renter"
      ? "renter"
      : null;
  const dailyRate = booking.dailyRateSnapshot ?? (booking.rentalDays ? booking.price / booking.rentalDays : booking.price);
  const deposit = booking.depositSnapshot ?? booking.depositAmount ?? 0;
  const total = booking.totalAmountSnapshot ?? booking.totalAmountPayable ?? booking.price + deposit;
  const signed = Boolean(booking.ownerSignedAt && booking.renterSignedAt);

  return (
    <main className="page-wrap inner-page agreement-page">
      <div className="agreement-toolbar"><Link className="booking-back-link" href={`/bookings/${booking.id}`}><ArrowLeft size={15} /> Booking details</Link><button className="button button-outline print-agreement-button" type="button" onClick={() => window.print()}><Printer size={15} /> Print agreement</button></div>
      <div className="agreement-page-heading"><span className="eyebrow">C5.1 · C5.3 · C5.4 · Digital agreement</span><h1>Equipment Rental Agreement</h1><p>দুই পক্ষের শর্ত এক জায়গায়—পর্যালোচনা, সম্মতি এবং OTP স্বাক্ষরের জন্য।</p></div>

      <div className="agreement-layout">
        <article className="printable-agreement">
          <header className="agreement-document-head"><span className="agreement-document-mark">ধার</span><div><span>{AGREEMENT_VERSION}</span><strong>BOOKING · {booking.id}</strong></div></header>
          <h2>Equipment Rental Agreement</h2>
          <p className="agreement-preamble">This agreement records the rental terms for the equipment and dates below. Both parties must review and sign with a separate 6-digit OTP before payment can proceed.</p>
          <section className="agreement-document-section"><h3>1. Parties</h3><div className="agreement-parties"><div><span>Owner</span><strong>{booking.owner}</strong></div><div><span>Renter</span><strong>{booking.renterName ?? "Rafi Ahmed"}</strong><small>{booking.renterVerificationStatus === "Verified" ? "Identity verified" : "Identity review status: awaiting / not verified"}</small></div></div></section>
          <section className="agreement-document-section"><h3>2. Equipment & rental period</h3><div className="agreement-parties"><div><span>Item</span><strong>{booking.listing}</strong></div><div><span>Pickup area</span><strong>{booking.location} · pickup only</strong></div><div><span>Rental starts</span><strong>{booking.start} · {booking.pickupTime ?? "Time to be agreed"}</strong></div><div><span>Return due</span><strong>{booking.end} · {booking.returnTime ?? "Time to be agreed"}</strong></div><div><span>Booking purpose</span><strong>{booking.purpose ?? "Not provided"}</strong></div></div></section>
          <section className="agreement-document-section"><h3>3. Agreed price & payment</h3><div className="agreement-price-list"><div><span>Daily rental rate × {booking.rentalDays ?? "—"} days</span><strong>{formatTaka(dailyRate)} × {booking.rentalDays ?? "—"} = {formatTaka(booking.price)}</strong></div><div><span>Security deposit</span><strong>{formatTaka(deposit)}</strong></div><div><span>Platform fee</span><strong>{formatTaka(booking.platformFee ?? 0)}</strong></div><div className="agreement-total-line"><span>Total amount payable</span><strong>{formatTaka(total)}</strong></div></div><p>Payment is not confirmed by signing this agreement. Payment remains pending until explicitly verified; no escrow or held-funds arrangement is represented.</p></section>
          <section className="agreement-document-section"><h3>4. Pickup, return & condition</h3><ul><li>Pickup and return are in person; delivery or courier service is not part of this Q1 agreement.</li><li>Both parties inspect the item together at handover and confirm by phone. The item is returned directly to the owner by the agreed time.</li><li>Existing wear or damage recorded in the listing and before-handover photos is distinguished from new damage during use.</li><li>The renter uses the equipment carefully and reports loss, damage, or delay promptly. Disputes are handled by phone and reviewed manually.</li></ul></section>
          <section className="agreement-document-section"><h3>5. Deposit, cancellation & responsibilities</h3><ul><li>The deposit is separate from rent, subject to platform rules and owner confirmation; its return is reviewed after return.</li><li>The same common Q1 cancellation policy applies to all bookings. Cancellation/refund decisions and refunds are handled manually.</li><li>The owner provides the item as described and records its condition. The renter follows operating instructions and returns it in the agreed condition.</li><li>Both parties agree to communicate directly by phone for pickup, handover, return, and dispute resolution. Contact details unlock only after payment is confirmed Paid.</li></ul></section>
          <section className="agreement-document-section agreement-acceptance-record"><h3>Agreement Acceptance Record</h3><div><span>Agreement version</span><strong>{AGREEMENT_VERSION}</strong></div><div><span>Owner acceptance</span><strong>{booking.ownerSignedAt ? dateTime(booking.ownerSignedAt) : "Pending"}</strong></div><div><span>Renter acceptance</span><strong>{booking.renterSignedAt ? dateTime(booking.renterSignedAt) : "Pending"}</strong></div><div><span>OTP verification</span><strong>{signed ? "Owner & Renter verified" : `${booking.ownerSignedAt ? "Owner verified" : "Owner pending"} · ${booking.renterSignedAt ? "Renter verified" : "Renter pending"}`}</strong></div><div><span>Booking reference</span><strong>{booking.id}</strong></div></section>
          <p className="agreement-readonly-note"><LockKeyhole size={13} /> Acceptance timestamps are append-only. This agreement record cannot be edited or deleted.</p>
        </article>

        <aside className="agreement-side-panel">
          {!signer ? <section className="booking-detail-card agreement-role-notice"><LockKeyhole size={18} /><h2>Choose a signing role</h2><p>{role === "Owner" ? "এই বুকিংটি আপনার Owner demo account-এর সঙ্গে মেলেনি।" : "সই করতে Demo Role Switcher থেকে Renter: Rafi অথবা Owner: Karim নির্বাচন করুন।"}</p></section> : <AgreementSignerPanel key={signer} booking={booking} signer={signer} />}
          <section className="booking-detail-card agreement-record-summary"><span className="eyebrow">Signature progress</span><h2>{signed ? "Agreement complete" : "Both parties must sign"}</h2><div><span>Owner</span><strong>{booking.ownerSignedAt ? "OTP verified" : "Awaiting signature"}</strong></div><div><span>Renter</span><strong>{booking.renterSignedAt ? "OTP verified" : "Awaiting signature"}</strong></div>{signed ? <p className="agreement-payment-unlocked"><Check size={14} /> Payment CTA unlocked</p> : <p className="agreement-payment-locked"><LockKeyhole size={14} /> Payment locked until both signatures</p>}{signed ? <button className="button button-primary" type="button" onClick={() => router.push(`/bookings/${booking.id}`)}>Continue to unlocked payment step</button> : null}</section>
        </aside>
      </div>
    </main>
  );
}
