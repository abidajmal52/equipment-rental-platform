"use client";

import Link from "next/link";
import { ArrowRight, CircleDollarSign, Clock3, RotateCcw, ShieldCheck } from "lucide-react";
import { formatTaka } from "@/lib/format";
import { useRentalStore } from "@/lib/store";
import { PaymentStatusBadge } from "@/components/payment-ui";

export function AdminPaymentsView() {
  const payments = useRentalStore((state) => state.payments);
  const bookings = useRentalStore((state) => state.bookings);
  const workTasks = useRentalStore((state) => state.workTasks);
  const pendingPayments = payments.filter((payment) => payment.status === "Payment pending" || payment.status === "Payment verification required").length;
  const pendingSettlement = payments.filter((payment) => payment.status === "Payment successful" && payment.settlementStatus === "Pending manual settlement").length;
  const reviewTasks = workTasks
    .filter((task) => task.category === "Payment verification" || task.category === "Financial settlement")
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

  return (
    <>
      <div className="admin-page-title"><div><span className="eyebrow">Manual financial operations</span><h1>Payments</h1><p>Verify provider status, review refunds, and settle owners manually—no credentials or automatic transfers.</p></div><Link className="button button-outline compact-button" href="/admin/work-list">Open W5.1 <ArrowRight size={14} /></Link></div>
      <section className="payment-admin-stats">
        <article><span><CircleDollarSign size={16} /> Payment records</span><strong>{payments.length}</strong></article>
        <article><span><Clock3 size={16} /> Awaiting verification</span><strong>{pendingPayments}</strong></article>
        <article><span><RotateCcw size={16} /> Manual settlement</span><strong>{pendingSettlement}</strong></article>
      </section>

      <section className="admin-panel payment-admin-panel">
        <div className="panel-heading"><div><h2>Booking ↔ Payment register</h2><p>One booking has exactly one payment record and transaction reference.</p></div><ShieldCheck size={18} /></div>
        <div className="table-scroll">
          <table className="admin-table payment-admin-table">
            <thead><tr><th>Booking / Payment</th><th>Renter · Owner</th><th>Provider · TrxID</th><th>Amount paid</th><th>Payment status</th><th>Hold / settlement</th></tr></thead>
            <tbody>{payments.map((payment) => {
              const booking = bookings.find((item) => item.id === payment.bookingId);
              return (
                <tr key={payment.id}>
                  <td><strong>{payment.bookingId}</strong><small>{payment.id}</small></td>
                  <td>{booking?.renterName ?? "Renter"}<small>Owner · {booking?.owner ?? "—"}</small></td>
                  <td>{payment.provider}<small>{payment.transactionReference}</small></td>
                  <td>{formatTaka(payment.amount)}</td>
                  <td><PaymentStatusBadge status={payment.status} /></td>
                  <td>{payment.heldFundsConfirmed ? "Provider-confirmed hold" : payment.status === "Payment successful" ? "Pending manual settlement" : "Not held"}<small>Refund · {payment.refundStatus}{payment.refundAmount ? ` · ${formatTaka(payment.refundAmount)}` : ""}</small></td>
                </tr>
              );
            })}</tbody>
          </table>
        </div>
      </section>

      <section className="admin-panel payment-review-panel">
        <div className="panel-heading"><div><h2>Manual settlement & refund reviews</h2><p>These rows are W5.1 work items. Resolution records review only; no money is moved here.</p></div></div>
        {reviewTasks.length ? <div className="payment-review-list">{reviewTasks.map((task) => {
          const payment = payments.find((item) => item.bookingId === task.reference || item.id === task.reference);
          const isRefund = task.title.toLowerCase().includes("refund") || payment?.refundStatus === "Pending review";
          return (
            <article className="payment-review-row" key={task.id}>
              <div className="payment-review-icon">{isRefund ? <RotateCcw size={17} /> : task.category === "Payment verification" ? <ShieldCheck size={17} /> : <CircleDollarSign size={17} />}</div>
              <div className="payment-review-copy"><strong>{task.title}</strong><span>{task.reference} · {task.relatedUser} · {task.relatedItem}</span>{payment ? <small>{payment.id} · {isRefund ? `Refund review ${formatTaka(payment.refundAmount ?? 0)}` : payment.settlementStatus}</small> : null}</div>
              <span className={`work-status ${task.status.toLowerCase().replace(" ", "-")}`}>{task.status}</span>
              <Link className="worklist-action" href="/admin/work-list">Open W5.1 <ArrowRight size={14} /></Link>
            </article>
          );
        })}</div> : <p className="payment-admin-empty">No manual payment reviews are queued.</p>}
      </section>
      <p className="payment-admin-footnote"><ShieldCheck size={15} /> Funds are shown as held only when the provider record explicitly confirms a held-funds arrangement. Ordinary payment verification is not escrow.</p>
    </>
  );
}
