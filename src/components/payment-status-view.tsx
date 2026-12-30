"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BadgeCheck, CircleHelp, RefreshCw, ShieldCheck } from "lucide-react";
import { formatTaka } from "@/lib/format";
import { PaymentHoldStatus, PaymentStatusBadge } from "@/components/payment-ui";
import { useRentalStore } from "@/lib/store";

const subscribeToHydration = () => () => {};

export function PaymentStatusView({ bookingId }: { bookingId: string }) {
  const bookings = useRentalStore((state) => state.bookings);
  const payments = useRentalStore((state) => state.payments);
  const role = useRentalStore((state) => state.role);
  const renterName = useRentalStore((state) => state.verificationName);
  const verifyPayment = useRentalStore((state) => state.verifyPayment);
  const cancelPayment = useRentalStore((state) => state.cancelPayment);
  const mounted = useSyncExternalStore(subscribeToHydration, () => true, () => false);
  const booking = bookings.find((item) => item.id === bookingId);
  const payment = payments.find((item) => item.bookingId === bookingId);
  const [checking, setChecking] = useState(false);

  if ((!booking || !payment) && !mounted) return <main className="page-wrap inner-page"><p>পেমেন্টের অবস্থা যাচাই হচ্ছে…</p></main>;
  if (!booking) return <main className="page-wrap inner-page narrow-page"><section className="booking-not-found"><h1>Booking not found</h1><Link href="/bookings">My Bookings</Link></section></main>;
  if (role !== "Admin" && (role === "Guest"
    || (role === "Owner" && booking.owner !== "Karim Ahmed")
    || (role === "Renter" && booking.renterName && booking.renterName !== renterName))) {
    return <main className="page-wrap inner-page narrow-page"><section className="booking-not-found"><h1>Payment access restricted</h1><p>এই পেমেন্টের তথ্য শুধু বুকিংয়ের Owner, Renter বা অনুমোদিত Admin দেখতে পারেন।</p><Link className="button button-outline" href="/bookings">My Bookings</Link></section></main>;
  }
  if (!payment) return <main className="page-wrap inner-page narrow-page"><section className="booking-not-found"><CircleHelp size={20} /><h1>No payment attempt found</h1><p>এই বুকিংয়ের জন্য এখনো কোনো payment record তৈরি হয়নি।</p><Link className="button button-primary" href={`/bookings/${bookingId}/pay`}>Open secure checkout <ArrowRight size={15} /></Link></section></main>;

  const checkingAllowed = payment.status === "Payment pending"
    || payment.status === "Payment verification required"
    || (payment.status === "Payment failed" && payment.verificationResult === "Verification failed");
  const canCancel = payment.status === "Payment pending" || payment.status === "Payment verification required";

  function checkStatus() {
    if (checking || !checkingAllowed) return;
    setChecking(true);
    window.setTimeout(() => {
      verifyPayment(bookingId);
      setChecking(false);
    }, 900);
  }

  function cancelAttempt() {
    if (!payment) return;
    cancelPayment(bookingId, payment.provider);
  }

  return (
    <main className="page-wrap inner-page payment-status-page">
      <Link className="booking-back-link" href={`/bookings/${bookingId}`}><ArrowLeft size={15} /> Booking details</Link>
      <div className="payment-page-heading"><span className="eyebrow">D2.1 · D2.2 · Provider status</span><h1>Payment result</h1><p>Only a verified provider response updates the booking. A screenshot or browser redirect alone is never proof of payment.</p></div>

      <div className="payment-result-layout">
        <section className={`payment-result-card ${payment.status.toLowerCase().replaceAll(" ", "-")}`}>
          <div className="payment-result-icon">{payment.status === "Payment successful" ? <BadgeCheck size={23} /> : payment.status === "Payment failed" ? <CircleHelp size={23} /> : <RefreshCw size={22} />}</div>
          <span className="eyebrow">Booking · {booking.id}</span>
          <h2>{checking ? "Checking payment status..." : payment.status}</h2>
          <p>{checking
            ? "The simulated provider is checking its transaction record. Do not retry while this check is in progress."
            : payment.status === "Payment successful"
              ? "Provider verification is complete. This booking is marked Paid."
              : payment.status === "Payment verification required"
                ? "The hosted page returned, but payment is not confirmed yet. Check the provider’s transaction record."
                : payment.status === "Payment pending"
                  ? "The provider has not returned a final result. You can check again without creating another payment."
                  : payment.status === "Payment cancelled"
                    ? "The payment attempt was cancelled. No payment was confirmed."
                    : "The provider did not verify this payment. The booking remains unpaid; retry with the same Payment ID if the payment window is open."}</p>
          <PaymentStatusBadge status={payment.status} />
          {checking ? <div className="payment-checking-indicator"><span className="payment-spinner" /> Checking payment status...</div> : payment.verificationResult ? <div className={`payment-verification-result ${payment.verificationResult === "Verified" ? "verified" : payment.verificationResult === "Verification failed" ? "failed" : "pending"}`}><ShieldCheck size={15} /><strong>{payment.verificationResult}</strong></div> : null}
          {checkingAllowed ? <button className="button button-primary" type="button" disabled={checking} onClick={checkStatus}><RefreshCw size={15} /> {checking ? "Checking..." : "Check status again"}</button> : payment.status === "Payment cancelled" ? <Link className="button button-primary" href={`/bookings/${bookingId}/pay`}>Retry payment <ArrowRight size={15} /></Link> : <Link className="button button-outline" href={`/bookings/${bookingId}`}>View booking <ArrowRight size={15} /></Link>}
          {payment.status === "Payment failed" ? <Link className="payment-cancel-link" href={`/bookings/${bookingId}/pay`}>Start another attempt with this Payment ID</Link> : null}
          {canCancel ? <button className="payment-cancel-link" type="button" onClick={cancelAttempt}>Cancel this payment attempt</button> : null}
        </section>

        <aside className="payment-result-details">
          <section className="payment-panel">
            <span className="eyebrow">D1.4 · One booking, one payment</span>
            <h2>{booking.listing}</h2>
            <dl className="payment-reference-list"><div><dt>Booking ID</dt><dd>{booking.id}</dd></div><div><dt>Payment ID</dt><dd>{payment.id}</dd></div><div><dt>Transaction reference</dt><dd>{payment.transactionReference}</dd></div><div><dt>Provider</dt><dd>{payment.provider}</dd></div><div><dt>Amount</dt><dd>{formatTaka(payment.amount)}</dd></div></dl>
            <p className="payment-one-to-one-note">A retry reuses this Payment ID; duplicate payment initiation is disabled while the provider is pending or after successful confirmation.</p>
          </section>
          {payment.status === "Payment successful" ? <PaymentHoldStatus payment={payment} /> : null}
        </aside>
      </div>
    </main>
  );
}
