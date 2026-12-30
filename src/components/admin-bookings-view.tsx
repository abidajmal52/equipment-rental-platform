"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays, Search, X } from "lucide-react";
import { PaymentStatusBadge } from "@/components/payment-ui";
import { useRentalStore } from "@/lib/store";
import { formatTaka } from "@/lib/format";

const filters = ["All", "Pending", "Active", "Return pending", "Completed", "Rejected"] as const;
type BookingFilter = (typeof filters)[number];

function matchesFilter(status: string, filter: BookingFilter) {
  if (filter === "All") return true;
  if (filter === "Pending") return ["Awaiting confirmation", "Accepted", "Payment pending"].includes(status);
  if (filter === "Active") return ["Confirmed", "Awaiting pickup", "Active rental"].includes(status);
  if (filter === "Completed") return ["Returned", "Completed"].includes(status);
  return status === filter;
}

export function AdminBookingsView() {
  const bookings = useRentalStore((state) => state.bookings);
  const payments = useRentalStore((state) => state.payments);
  const records = useRentalStore((state) => state.handoverRecords);
  const [filter, setFilter] = useState<BookingFilter>("All");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const items = useMemo(() => bookings.filter((booking) => {
    const text = `${booking.id} ${booking.listing} ${booking.owner} ${booking.renterName ?? ""} ${booking.location}`.toLowerCase();
    return matchesFilter(booking.status, filter) && text.includes(query.toLowerCase().trim());
  }), [bookings, filter, query]);
  const selected = bookings.find((booking) => booking.id === selectedId);
  const selectedPayment = payments.find((payment) => payment.bookingId === selectedId);
  const selectedRecord = selectedId ? records[selectedId] : undefined;

  return (
    <>
      <div className="admin-page-title"><div><span className="eyebrow">Marketplace operations</span><h1>Bookings</h1><p>Track booking decisions, payment confirmation, active custody, return review and completion.</p></div><span className="admin-handover-count">{bookings.length} total</span></div>
      <section className="admin-panel admin-live-list-panel">
        <div className="admin-list-toolbar"><label className="admin-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search booking, item, renter or owner..." aria-label="Search bookings" /></label><span className="admin-live-count">{items.length} results</span></div>
        <div className="worklist-tabs admin-live-tabs">{filters.map((item) => <button type="button" key={item} className={`worklist-tab${filter === item ? " active" : ""}`} onClick={() => setFilter(item)}>{item}</button>)}</div>
        {items.length ? <div className="table-scroll"><table className="admin-table large-table"><thead><tr><th>Booking</th><th>Renter</th><th>Equipment</th><th>Owner</th><th>Dates</th><th>Total</th><th>Status</th><th /></tr></thead><tbody>{items.map((booking) => <tr key={booking.id}><td className="table-id">{booking.id}</td><td>{booking.renterName ?? "—"}</td><td>{booking.listing}</td><td>{booking.owner}</td><td>{booking.start} – {booking.end}</td><td>{formatTaka(booking.totalAmountSnapshot ?? booking.totalAmountPayable ?? booking.price)}</td><td><span className={`booking-status-badge ${booking.status.toLowerCase().replaceAll(" ", "-")}`}>{booking.status}</span></td><td><button className="row-action" type="button" aria-label={`Open ${booking.id}`} onClick={() => setSelectedId(booking.id)}><ArrowRight size={15} /></button></td></tr>)}</tbody></table></div> : <div className="admin-handover-empty"><CalendarDays size={18} /><span>No bookings match this search and status.</span></div>}
      </section>
      {selected ? <><button className="drawer-backdrop" type="button" aria-label="Close booking details" onClick={() => setSelectedId(null)} /><aside className="admin-return-drawer admin-booking-drawer" aria-label={`Booking details for ${selected.id}`}><div className="task-detail-head"><div><span className="sms-kicker">BOOKING REGISTER · {selected.id}</span><h2>{selected.listing}</h2></div><button type="button" aria-label="Close booking details" onClick={() => setSelectedId(null)}><X size={18} /></button></div><div className="admin-return-drawer-body"><div className="admin-return-summary"><strong>{selected.status}</strong><span>{selected.renterName ?? "Renter"} · {selected.owner}</span><small>{selected.start} – {selected.end} · Pickup-only · {selected.location}</small></div><dl className="admin-booking-facts"><div><dt>Booking reference</dt><dd>{selected.id}</dd></div><div><dt>Locked total</dt><dd>{formatTaka(selected.totalAmountSnapshot ?? selected.totalAmountPayable ?? selected.price)}</dd></div><div><dt>Rent / deposit</dt><dd>{formatTaka(selected.dailyRateSnapshot ?? selected.price)} / day · {formatTaka(selected.depositSnapshot ?? selected.depositAmount ?? 0)}</dd></div><div><dt>Payment</dt><dd>{selectedPayment ? <><PaymentStatusBadge status={selectedPayment.status} /><span> {selectedPayment.id} · {selectedPayment.transactionReference}</span></> : "No payment record"}</dd></div><div><dt>Agreement</dt><dd>{selected.ownerSignedAt ? `Owner signed ${selected.ownerSignedAt}` : "Owner signature pending"} · {selected.renterSignedAt ? "Renter signed" : "Renter signature pending"}</dd></div><div><dt>Return</dt><dd>{selectedRecord?.returnOutcome ?? (selectedRecord?.returnStartedAt ? "Awaiting owner inspection" : "Not started")}</dd></div></dl><div className="admin-booking-drawer-links"><Link className="button button-outline" href="/admin/payments">Open payments <ArrowRight size={14} /></Link><Link className="button button-outline" href="/admin/handover-return">Handover & return logs <ArrowRight size={14} /></Link></div></div></aside></> : null}
    </>
  );
}
