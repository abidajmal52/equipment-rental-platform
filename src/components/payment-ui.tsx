import { BadgeCheck, Clock3, ShieldAlert, WalletCards, XCircle } from "lucide-react";
import { formatTaka } from "@/lib/format";
import type { Payment } from "@/lib/data";

const paymentStatusIcons = {
  "Payment successful": BadgeCheck,
  "Payment pending": Clock3,
  "Payment failed": ShieldAlert,
  "Payment cancelled": XCircle,
  "Payment verification required": Clock3,
};

export function PaymentStatusBadge({ status }: { status: Payment["status"] }) {
  const Icon = paymentStatusIcons[status];
  return <span className={`payment-state-badge ${status.toLowerCase().replaceAll(" ", "-")}`}><Icon size={14} />{status}</span>;
}

export function PaymentHoldStatus({ payment }: { payment: Payment }) {
  if (payment.status !== "Payment successful") return null;
  if (payment.heldFundsConfirmed) {
    return (
      <section className="payment-hold-card held">
        <div className="payment-hold-heading"><WalletCards size={18} /><div><span className="eyebrow">Provider-confirmed hold</span><h2>Funds on Hold</h2></div></div>
        <dl><div><dt>Amount held</dt><dd>{formatTaka(payment.amount)}</dd></div><div><dt>Booking reference</dt><dd>{payment.bookingId}</dd></div></dl>
        <p>এই simulated provider স্পষ্টভাবে held-funds arrangement নিশ্চিত করেছে। Return review শেষ না হওয়া পর্যন্ত owner settlement হবে না।</p>
      </section>
    );
  }
  return (
    <section className="payment-hold-card manual">
      <div className="payment-hold-heading"><BadgeCheck size={18} /><div><span className="eyebrow">Payment verified</span><h2>Payment Verified — Pending Manual Settlement</h2></div></div>
      <dl><div><dt>Booking reference</dt><dd>{payment.bookingId}</dd></div><div><dt>Settlement status</dt><dd>Pending manual settlement</dd></div></dl>
      <p>Provider payment is verified, but it did not confirm held funds. Owner settlement and any refund require manual review after the return review.</p>
    </section>
  );
}
