"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, BadgeCheck, CreditCard, LockKeyhole, ShieldCheck } from "lucide-react";
import { formatTaka } from "@/lib/format";
import type { PaymentProvider } from "@/lib/data";
import { useRentalStore } from "@/lib/store";
import { PaymentStatusBadge } from "@/components/payment-ui";

const subscribeToHydration = () => () => {};
const providers: Array<{ id: PaymentProvider; label: string; detail: string }> = [
  { id: "bKash", label: "bKash", detail: "Hosted mobile payment simulation" },
  { id: "Nagad", label: "Nagad", detail: "Hosted mobile payment simulation" },
  { id: "Card hosted gateway", label: "Card", detail: "Hosted gateway simulation" },
];

export function PaymentCheckoutView({ bookingId }: { bookingId: string }) {
  const router = useRouter();
  const bookings = useRentalStore((state) => state.bookings);
  const payments = useRentalStore((state) => state.payments);
  const role = useRentalStore((state) => state.role);
  const renterName = useRentalStore((state) => state.verificationName);
  const simulationOutcome = useRentalStore((state) => state.paymentSimulationOutcome);
  const beginPayment = useRentalStore((state) => state.beginPayment);
  const cancelPayment = useRentalStore((state) => state.cancelPayment);
  const mounted = useSyncExternalStore(subscribeToHydration, () => true, () => false);
  const booking = bookings.find((item) => item.id === bookingId);
  const payment = payments.find((item) => item.bookingId === bookingId);
  const [provider, setProvider] = useState<PaymentProvider>("bKash");
  const [error, setError] = useState("");
  const [expired, setExpired] = useState(false);
  const paymentDeadlineAt = booking?.paymentDeadlineAt;
  useEffect(() => {
    if (!paymentDeadlineAt) return;
    const checkDeadline = () => setExpired(Date.parse(paymentDeadlineAt) <= Date.now());
    checkDeadline();
    const timer = window.setInterval(checkDeadline, 1000);
    return () => window.clearInterval(timer);
  }, [paymentDeadlineAt]);

  if (!booking && !mounted) return <main className="page-wrap inner-page"><p>পেমেন্টের তথ্য লোড হচ্ছে…</p></main>;
  if (!booking) return <main className="page-wrap inner-page narrow-page"><section className="booking-not-found"><h1>Booking not found</h1><Link href="/bookings">My Bookings</Link></section></main>;
  if (role !== "Renter" || (booking.renterName && booking.renterName !== renterName)) {
    return <main className="page-wrap inner-page narrow-page"><section className="booking-not-found"><LockKeyhole size={19} /><h1>Renter access required</h1><p>Payment can only be initiated by the renter assigned to this booking.</p><Link className="button button-outline" href="/bookings"><ArrowLeft size={15} /> My Bookings</Link></section></main>;
  }

  const agreementSigned = Boolean(booking.ownerSignedAt && booking.renterSignedAt);
  const amount = booking.totalAmountSnapshot ?? booking.totalAmountPayable ?? booking.price + (booking.depositAmount ?? 0);
  const dailyRate = booking.dailyRateSnapshot ?? (booking.rentalDays ? booking.price / booking.rentalDays : booking.price);
  const deposit = booking.depositSnapshot ?? booking.depositAmount ?? 0;
  const existingPaymentInProgress = payment?.status === "Payment pending" || payment?.status === "Payment verification required";
  const existingPaymentComplete = payment?.status === "Payment successful";
  const canPay = agreementSigned && booking.status === "Payment pending" && booking.paymentStatus !== "Paid" && !existingPaymentInProgress && !existingPaymentComplete;
  function startHostedPayment() {
    setError("");
    const id = beginPayment(bookingId, provider);
    if (!id) {
      setError("পেমেন্ট শুরু করা যায়নি। বুকিংয়ের স্বাক্ষর, সময়সীমা ও Payment status আবার যাচাই করুন।");
      return;
    }
    router.push(`/bookings/${bookingId}/payment-status`);
  }

  function cancelHostedPayment() {
    cancelPayment(bookingId, provider);
    router.push(`/bookings/${bookingId}/payment-status`);
  }

  return (
    <main className="page-wrap inner-page payment-page">
      <Link className="booking-back-link" href={`/bookings/${booking.id}`}><ArrowLeft size={15} /> Booking details</Link>
      <div className="payment-page-heading"><span className="eyebrow">D1.3 · Safe hosted checkout</span><h1>Pay to Confirm Booking</h1><p>Secure provider simulation for your rental. This page never collects a PIN or stores card credentials.</p></div>
      <div className="payment-layout">
        <section className="payment-main-column">
          <article className="payment-booking-card">
            <div className="payment-item-image" style={{ backgroundImage: `url("${booking.image}")` }} role="img" aria-label={booking.listing} />
            <div><span className="eyebrow">Booking reference · {booking.id}</span><h2>{booking.listing}</h2><p>{booking.start} – {booking.end} · {booking.location}</p></div>
          </article>

          <section className="payment-panel">
            <div className="payment-panel-heading"><span>01</span><div><h2>Choose a hosted payment provider</h2><p>Your payment details stay with the simulated provider.</p></div></div>
            <div className="payment-provider-list" role="radiogroup" aria-label="Payment provider">
              {providers.map((option) => <button key={option.id} type="button" role="radio" aria-checked={provider === option.id} className={provider === option.id ? "payment-provider selected" : "payment-provider"} onClick={() => setProvider(option.id)}><span className={`provider-mark ${option.id === "bKash" ? "bkash" : option.id === "Nagad" ? "nagad" : "card"}`}>{option.id === "Card hosted gateway" ? <CreditCard size={17} /> : option.label}</span><span><strong>{option.label === "Card" ? "Card · hosted gateway" : option.label}</strong><small>{option.detail}</small></span><span className="provider-radio" /></button>)}
            </div>
            <div className="hosted-checkout-note"><LockKeyhole size={16} /><p>Continue opens a local hosted-checkout simulation. <strong>No PIN, OTP, card number, CVV, or banking password is requested or stored here.</strong></p></div>
          </section>

          <section className="payment-security-strip"><ShieldCheck size={18} /><div><strong>Protected checkout flow</strong><p>Booking ID and Payment ID remain bound 1-to-1. A redirect or screenshot is never treated as payment confirmation.</p></div><BadgeCheck size={17} /></section>
        </section>

        <aside className="payment-aside">
          <section className="payment-panel payment-summary-panel">
            <span className="eyebrow">Transparent total</span><h2>Amount payable</h2>
            <div className="payment-cost-lines"><div><span>Daily rental × {booking.rentalDays ?? "—"} days</span><strong>{formatTaka(dailyRate)} × {booking.rentalDays ?? "—"} = {formatTaka(booking.price)}</strong></div><div><span>Security deposit</span><strong>{formatTaka(deposit)}</strong></div><div><span>Platform fee</span><strong>{formatTaka(booking.platformFee ?? 0)}</strong></div><div className="payment-total-line"><span>Total in BDT</span><strong>{formatTaka(amount)}</strong></div></div>
            <div className="payment-id-map"><div><span>Booking ID</span><strong>{booking.id}</strong></div><div><span>Payment ID</span><strong>{payment?.id ?? "Assigned on first attempt"}</strong></div><small>One booking ↔ one payment record. Retry reuses the same Payment ID.</small></div>
            {payment ? <PaymentStatusBadge status={payment.status} /> : null}
            {existingPaymentInProgress || existingPaymentComplete ? <Link className="button button-primary payment-submit-button" href={`/bookings/${bookingId}/payment-status`}>{existingPaymentComplete ? "View confirmed payment" : "View payment status"} <ArrowRight size={15} /></Link> : (
              <>
                <button className="button button-primary payment-submit-button" type="button" disabled={!canPay || expired} onClick={startHostedPayment}><LockKeyhole size={15} /> Continue securely · {formatTaka(amount)}</button>
                {expired ? <p className="payment-error" role="alert">The 2-hour payment window has expired. Contact support before retrying this booking.</p> : null}
                {!agreementSigned ? <p className="payment-locked-copy">Payment stays locked until both Owner and Renter sign the agreement by OTP.</p> : null}
                {error ? <p className="payment-error" role="alert">{error}</p> : null}
                {canPay && !expired ? <button className="payment-cancel-link" type="button" onClick={cancelHostedPayment}>Cancel this payment attempt</button> : null}
              </>
            )}
            <p className="payment-simulation-caption">Demo provider result: <strong>{simulationOutcome}</strong>. Change it from the Demo bar’s Pay test controls.</p>
          </section>
        </aside>
      </div>
    </main>
  );
}
