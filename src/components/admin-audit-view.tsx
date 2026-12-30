"use client";

import { useMemo, useState } from "react";
import { Activity, LockKeyhole, Search, X } from "lucide-react";
import { useRentalStore } from "@/lib/store";
import type { AuditEvent } from "@/lib/data";

const categories = ["All", "Identity", "Listing", "Agreement", "Payment", "Handover", "Return"] as const;
type AuditCategoryFilter = (typeof categories)[number];

function formatTimestamp(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Dhaka",
  }).format(new Date(value));
}

export function AdminAuditView() {
  const auditEvents = useRentalStore((state) => state.auditEvents);
  const [category, setCategory] = useState<AuditCategoryFilter>("All");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<AuditEvent | null>(null);
  const items = useMemo(() => [...auditEvents].sort((a, b) => b.at.localeCompare(a.at)).filter((event) => {
    const matchesCategory = category === "All" || event.category === category;
    const text = `${event.category} ${event.event} ${event.actor} ${event.reference} ${event.summary}`.toLowerCase();
    return matchesCategory && text.includes(query.trim().toLowerCase());
  }), [auditEvents, category, query]);

  return (
    <>
      <div className="admin-page-title"><div><span className="eyebrow">Append-only operations record</span><h1>Audit Activity</h1><p>Timestamped identity access, review decisions, agreement signatures, payment checks, handovers and returns.</p></div><span className="handover-immutable-badge"><LockKeyhole size={13} /> Read-only</span></div>
      <section className="admin-panel admin-live-list-panel">
        <div className="admin-list-toolbar"><label className="admin-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search activity, actor or reference..." aria-label="Search audit activity" /></label><span className="admin-live-count">{items.length} immutable records</span></div>
        <div className="worklist-tabs admin-live-tabs audit-category-tabs">{categories.map((item) => <button type="button" key={item} className={`worklist-tab${category === item ? " active" : ""}`} onClick={() => setCategory(item)}>{item}</button>)}</div>
        {items.length ? <div className="admin-audit-feed">{items.map((event) => <article className="admin-audit-row" key={event.id}><span className={`admin-audit-icon ${event.category.toLowerCase()}`}><Activity size={16} /></span><div className="admin-audit-copy"><span>{event.category}</span><strong>{event.event}</strong><small>{event.actor} · {event.reference}</small><p>{event.summary}</p></div><time>{formatTimestamp(event.at)}</time><span className="admin-immutable-cell"><LockKeyhole size={12} /> Immutable</span><button className="row-action" type="button" aria-label={`View ${event.event}`} onClick={() => setSelected(event)}><Activity size={14} /></button></article>)}</div> : <div className="admin-handover-empty"><Activity size={18} /><span>No audit events match this search and category.</span></div>}
      </section>
      {selected ? <><button className="drawer-backdrop" type="button" aria-label="Close audit detail" onClick={() => setSelected(null)} /><aside className="admin-return-drawer admin-booking-drawer" aria-label="Audit record details"><div className="task-detail-head"><div><span className="sms-kicker">{selected.category.toUpperCase()} · IMMUTABLE</span><h2>{selected.event}</h2></div><button type="button" aria-label="Close audit detail" onClick={() => setSelected(null)}><X size={18} /></button></div><div className="admin-return-drawer-body"><dl className="admin-booking-facts"><div><dt>Actor</dt><dd>{selected.actor}</dd></div><div><dt>Reference</dt><dd>{selected.reference}</dd></div><div><dt>Timestamp</dt><dd>{formatTimestamp(selected.at)}</dd></div><div><dt>Summary</dt><dd>{selected.summary}</dd></div></dl><p className="admin-nid-privacy-note">Audit entries do not store full NID numbers, NID images, OTP values, payment credentials, or edit/delete controls.</p></div></aside></> : null}
    </>
  );
}
