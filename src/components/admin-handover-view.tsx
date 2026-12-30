"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, CheckCircle2, Clock3, LockKeyhole, X } from "lucide-react";
import { useRentalStore } from "@/lib/store";
import type { HandoverLogEntry, HandoverRecord } from "@/lib/data";

function formatTimestamp(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Dhaka",
  }).format(new Date(value));
}

type ReviewEntry = {
  entry: HandoverLogEntry;
  bookingId: string;
  record: HandoverRecord;
};

export function AdminHandoverView() {
  const tasks = useRentalStore((state) => state.workTasks)
    .filter((task) => task.category === "Handover")
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const returnTasks = useRentalStore((state) => state.workTasks)
    .filter((task) => task.category === "Return review")
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const records = Object.values(useRentalStore((state) => state.handoverRecords));
  const bookings = useRentalStore((state) => state.bookings);
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null);
  const mismatchTasks = tasks.filter((task) => task.title.includes("mismatch alert") && task.status !== "Completed");
  const openReturnTasks = returnTasks.filter((task) => task.status !== "Completed");
  const reviewTasks = [...mismatchTasks, ...openReturnTasks].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const entries: ReviewEntry[] = records.flatMap((record) => record.logs
    .map((entry) => ({ entry, bookingId: record.bookingId, record })))
    .sort((a, b) => b.entry.at.localeCompare(a.entry.at));
  const selectedRecord = records.find((record) => record.bookingId === selectedBookingId);
  const selectedBooking = bookings.find((booking) => booking.id === selectedBookingId);

  return (
    <>
      <div className="admin-page-title"><div><span className="eyebrow">Custody operations</span><h1>Handover & Return</h1><p>Review live handover alerts, return evidence and immutable custody events. NID numbers and document images are never shown here.</p></div></div>
      <section className="admin-handover-section">
        <div className="admin-handover-section-heading"><div><span className="eyebrow">W5.1 · Priority review</span><h2>Identity mismatch & return review</h2></div><span className="admin-handover-count">{reviewTasks.length} open</span></div>
        {reviewTasks.length ? <div className="admin-handover-alerts">{reviewTasks.map((task) => (
          <article className="admin-handover-alert" key={task.id}>
            <span className="admin-handover-alert-icon"><AlertTriangle size={18} /></span>
            <div className="admin-handover-alert-copy"><strong>{task.title}</strong><span>{task.reference} · {task.relatedUser} · {task.relatedItem}</span><small>{task.createdAt} · {task.priority} priority · {task.status}</small></div>
            {task.category === "Return review" && records.some((record) => record.bookingId === task.reference)
              ? <button className="button button-outline compact-button" type="button" onClick={() => setSelectedBookingId(task.reference)}>Inspect return evidence <ArrowRight size={14} /></button>
              : <Link className="button button-outline compact-button" href="/admin/work-list">Review in Work List <ArrowRight size={14} /></Link>}
          </article>
        ))}</div> : <div className="admin-handover-empty"><CheckCircle2 size={18} /><span>No open identity mismatch or return review alerts.</span></div>}
      </section>

      <section className="admin-handover-section">
        <div className="admin-handover-section-heading"><div><span className="eyebrow">E5.3 · E5.6 · Read-only</span><h2>Live custody & return timeline</h2></div><span className="handover-immutable-badge"><LockKeyhole size={13} /> Immutable</span></div>
        {entries.length ? <div className="admin-custody-table-wrap"><table className="admin-table admin-custody-table"><thead><tr><th>Event</th><th>Booking</th><th>Giver</th><th>Taker</th><th>Place</th><th>Recorded</th><th>Record</th></tr></thead><tbody>{entries.map(({ entry, bookingId }) => <tr key={entry.id}><td>{entry.type}{entry.returnOutcome ? ` · ${entry.returnOutcome}` : ""}</td><td className="table-id">{bookingId}</td><td>{entry.giver}</td><td>{entry.taker}</td><td>{entry.areaPlace}</td><td>{formatTimestamp(entry.at)}</td><td><span className="admin-immutable-cell"><LockKeyhole size={12} /> Read-only</span></td></tr>)}</tbody></table></div> : <div className="admin-handover-empty"><LockKeyhole size={17} /><span>Handover and return events will appear as they are recorded. Records cannot be edited or deleted.</span></div>}
      </section>

      <section className="admin-handover-section">
        <div className="admin-handover-section-heading"><div><span className="eyebrow">W5.1 · All handover work</span><h2>Handover tasks</h2></div><span className="admin-handover-count">{tasks.filter((task) => task.status !== "Completed").length} pending</span></div>
        {tasks.length ? <div className="admin-handover-task-list">{tasks.map((task) => <article className="admin-handover-task" key={task.id}><div><strong>{task.title}</strong><span>{task.reference} · {task.relatedUser} · {task.relatedItem}</span></div><span className={`work-status ${task.status.toLowerCase().replace(" ", "-")}`}>{task.status}</span><span className={`work-priority ${task.priority.toLowerCase()}`}>{task.priority}</span></article>)}</div> : <div className="admin-handover-empty"><Clock3 size={17} /><span>No handover tasks have been created.</span></div>}
      </section>

      {selectedRecord && selectedBooking ? (
        <>
          <button className="drawer-backdrop" type="button" aria-label="Close return evidence" onClick={() => setSelectedBookingId(null)} />
          <aside className="admin-return-drawer" aria-label={`Return evidence for ${selectedBooking.id}`}>
            <div className="task-detail-head"><div><span className="sms-kicker">E4.2 · RETURN REVIEW · {selectedBooking.id}</span><h2>{selectedBooking.listing}</h2></div><button type="button" aria-label="Close return evidence" onClick={() => setSelectedBookingId(null)}><X size={18} /></button></div>
            <div className="admin-return-drawer-body">
              <div className="admin-return-summary"><strong>{selectedRecord.returnOutcome ?? "Awaiting owner inspection"}</strong><span>{selectedBooking.renterName} · {selectedRecord.returnLocation ?? selectedBooking.location}</span><small>Reported {selectedRecord.returnReportedAt ? formatTimestamp(selectedRecord.returnReportedAt) : "—"} · {selectedRecord.returnLate ? "Late after grace period" : "Within one-hour grace"}</small></div>
              <h3>Return condition checks</h3>
              <ul className="admin-return-checks">{(selectedRecord.returnChecklistItems ?? []).map((item) => <li key={item.id}><div><strong>{item.label}</strong><span>{item.answer ?? "Not answered"}{item.issueNote ? ` · ${item.issueNote}` : ""}</span></div>{item.issuePhoto ? <div className="admin-return-evidence-image" style={{ backgroundImage: `url("${item.issuePhoto}")` }} role="img" aria-label={`Return issue evidence: ${item.label}`} /> : null}</li>)}</ul>
              <h3>Handover vs. return photos</h3>
              <div className="admin-return-photo-grid">{selectedRecord.photoSlots.map((slot) => <article key={slot}><strong>{slot}</strong><div><figure><span>Handover</span><div className="admin-return-evidence-image" style={{ backgroundImage: `url("${selectedRecord.handoverPhotos[slot] ?? selectedBooking.image}")` }} role="img" aria-label={`${slot} at handover`} /></figure><figure><span>Return</span>{selectedRecord.returnPhotos?.[slot] ? <div className="admin-return-evidence-image" style={{ backgroundImage: `url("${selectedRecord.returnPhotos[slot]}")` }} role="img" aria-label={`${slot} at return`} /> : <div className="admin-return-evidence-empty">No photo</div>}</figure></div></article>)}</div>
              <div className="handover-immutable-badge"><LockKeyhole size={13} /> Evidence is read-only · no edit or delete</div>
            </div>
          </aside>
        </>
      ) : null}
    </>
  );
}
