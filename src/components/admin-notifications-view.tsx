"use client";

import { useMemo, useState } from "react";
import { Bell, Search, X } from "lucide-react";
import { useRentalStore, type SmsMessage } from "@/lib/store";
import { maskPhoneRecipient } from "@/lib/privacy";

const smsFilters = ["All", "Sending", "Sent", "Failed"] as const;
type SmsFilter = (typeof smsFilters)[number];

function safeMessage(message: SmsMessage) {
  return message.message.replace(/\b\d{6}\b/g, "••••••");
}

function humanEvent(event: string) {
  return event.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
}

export function AdminNotificationsView() {
  const messages = useRentalStore((state) => state.smsMessages);
  const [filter, setFilter] = useState<SmsFilter>("All");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const items = useMemo(() => messages.filter((message) => {
    const matchesStatus = filter === "All" || message.status === filter;
    const text = `${message.title} ${message.recipient} ${message.event} ${safeMessage(message)}`.toLowerCase();
    return matchesStatus && text.includes(query.trim().toLowerCase());
  }), [filter, messages, query]);
  const selected = messages.find((message) => message.id === selectedId);

  return (
    <>
      <div className="admin-page-title"><div><span className="eyebrow">W4.2 · SMS event monitor</span><h1>Notifications</h1><p>Live SMS event log from the demo inbox. OTPs are masked in Admin; delivery state remains visible.</p></div><span className="admin-handover-count">{messages.length} events</span></div>
      <section className="admin-panel admin-live-list-panel">
        <div className="admin-list-toolbar"><label className="admin-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search event, recipient or message..." aria-label="Search notifications" /></label><span className="admin-live-count">{items.length} events</span></div>
        <div className="worklist-tabs admin-live-tabs">{smsFilters.map((item) => <button type="button" key={item} className={`worklist-tab${filter === item ? " active" : ""}`} onClick={() => setFilter(item)}>{item}{item !== "All" ? ` · ${messages.filter((message) => message.status === item).length}` : ""}</button>)}</div>
        {items.length ? <div className="table-scroll"><table className="admin-table large-table"><thead><tr><th>Notification</th><th>Recipient</th><th>Event</th><th>Created</th><th>Status</th><th /></tr></thead><tbody>{items.map((message) => <tr key={message.id}><td className="table-id">{message.title}</td><td>{maskPhoneRecipient(message.recipient)}</td><td>{humanEvent(message.event)}</td><td>{message.createdAt}</td><td><span className={`sms-status-pill ${message.status.toLowerCase()}`}>{message.status}</span></td><td><button className="row-action" type="button" aria-label={`Open ${message.title}`} onClick={() => setSelectedId(message.id)}><Bell size={15} /></button></td></tr>)}</tbody></table></div> : <div className="admin-handover-empty"><Bell size={18} /><span>No SMS notifications match this search and status.</span></div>}
      </section>
      {selected ? <><button className="drawer-backdrop" type="button" aria-label="Close notification details" onClick={() => setSelectedId(null)} /><aside className="admin-return-drawer admin-booking-drawer" aria-label={`Notification details for ${selected.title}`}><div className="task-detail-head"><div><span className="sms-kicker">W4.2 · {humanEvent(selected.event).toUpperCase()}</span><h2>{selected.title}</h2></div><button type="button" aria-label="Close notification details" onClick={() => setSelectedId(null)}><X size={18} /></button></div><div className="admin-return-drawer-body"><dl className="admin-booking-facts"><div><dt>Recipient</dt><dd>{maskPhoneRecipient(selected.recipient)}</dd></div><div><dt>Delivery state</dt><dd><span className={`sms-status-pill ${selected.status.toLowerCase()}`}>{selected.status}</span></dd></div><div><dt>Created</dt><dd>{selected.createdAt}</dd></div><div><dt>Message</dt><dd className="admin-notification-message">{safeMessage(selected)}</dd></div></dl><p className="admin-nid-privacy-note">Phone numbers and OTP values are masked in this operational event view.</p></div></aside></> : null}
    </>
  );
}
