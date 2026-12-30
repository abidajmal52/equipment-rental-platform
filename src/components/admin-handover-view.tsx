"use client";

import Link from "next/link";
import { AlertTriangle, ArrowRight, CheckCircle2, LockKeyhole } from "lucide-react";
import { useRentalStore } from "@/lib/store";

function formatTimestamp(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Dhaka",
  }).format(new Date(value));
}

export function AdminHandoverView() {
  const tasks = useRentalStore((state) => state.workTasks)
    .filter((task) => task.category === "Handover")
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const records = Object.values(useRentalStore((state) => state.handoverRecords));
  const bookings = useRentalStore((state) => state.bookings);
  const mismatchTasks = tasks.filter((task) => task.title.includes("mismatch alert") && task.status !== "Completed");
  const custodyEntries = records.flatMap((record) => record.logs
    .filter((entry) => entry.type === "Custody transferred")
    .map((entry) => ({ entry, booking: bookings.find((booking) => booking.id === record.bookingId) })));

  return (
    <>
      <div className="admin-page-title"><div><span className="eyebrow">Custody operations</span><h1>Handover & Return</h1><p>Review identity-mismatch alerts and immutable custody transfers. NID numbers and document images are not shown here.</p></div></div>
      <section className="admin-handover-section">
        <div className="admin-handover-section-heading"><div><span className="eyebrow">W5.1 · Priority review</span><h2>Identity mismatch alerts</h2></div><span className="admin-handover-count">{mismatchTasks.length} open</span></div>
        {mismatchTasks.length ? <div className="admin-handover-alerts">{mismatchTasks.map((task) => (
          <article className="admin-handover-alert" key={task.id}>
            <span className="admin-handover-alert-icon"><AlertTriangle size={18} /></span>
            <div className="admin-handover-alert-copy"><strong>{task.title}</strong><span>{task.reference} · {task.relatedUser} · {task.relatedItem}</span><small>{task.createdAt} · {task.priority} priority · {task.status}</small></div>
            <Link className="button button-outline compact-button" href="/admin/work-list">Review in Work List <ArrowRight size={14} /></Link>
          </article>
        ))}</div> : <div className="admin-handover-empty"><CheckCircle2 size={18} /><span>No open identity mismatch alerts.</span></div>}
      </section>
      <section className="admin-handover-section">
        <div className="admin-handover-section-heading"><div><span className="eyebrow">E5.3 · E5.6 · Read-only</span><h2>Completed custody transfers</h2></div><span className="handover-immutable-badge"><LockKeyhole size={13} /> Immutable</span></div>
        {custodyEntries.length ? <div className="admin-custody-table-wrap"><table className="admin-table admin-custody-table"><thead><tr><th>Booking</th><th>Giver</th><th>Taker</th><th>Place</th><th>Recorded</th><th>Record</th></tr></thead><tbody>{custodyEntries.map(({ entry, booking }) => <tr key={entry.id}><td className="table-id">{booking?.id ?? entry.id}</td><td>{entry.giver}</td><td>{entry.taker}</td><td>{entry.areaPlace}</td><td>{formatTimestamp(entry.at)}</td><td><span className="admin-immutable-cell"><LockKeyhole size={12} /> Read-only</span></td></tr>)}</tbody></table></div> : <div className="admin-handover-empty"><LockKeyhole size={17} /><span>Completed custody records will appear here. Records cannot be edited or deleted.</span></div>}
      </section>
      <section className="admin-handover-section">
        <div className="admin-handover-section-heading"><div><span className="eyebrow">W5.1 · All handover work</span><h2>Handover tasks</h2></div><span className="admin-handover-count">{tasks.filter((task) => task.status !== "Completed").length} pending</span></div>
        <div className="admin-handover-task-list">{tasks.map((task) => <article className="admin-handover-task" key={task.id}><div><strong>{task.title}</strong><span>{task.reference} · {task.relatedUser} · {task.relatedItem}</span></div><span className={`work-status ${task.status.toLowerCase().replace(" ", "-")}`}>{task.status}</span><span className={`work-priority ${task.priority.toLowerCase()}`}>{task.priority}</span></article>)}</div>
      </section>
    </>
  );
}
