"use client";

import { useState } from "react";
import { BadgeCheck, CheckCircle2, Clock3, ShieldAlert, X, XCircle } from "lucide-react";
import { formatTaka } from "@/lib/format";
import { useRentalStore, type ListingSubmission } from "@/lib/store";
import { VerificationBadge } from "@/components/verification-badge";

type ReviewAction = "Approve" | "Reject" | "Request Corrections";

export function AdminListingReview() {
  const submissions = useRentalStore((state) => state.listingSubmissions);
  const reviewListing = useRentalStore((state) => state.reviewListing);
  const addSmsMessage = useRentalStore((state) => state.addSmsMessage);
  const updateSmsStatus = useRentalStore((state) => state.updateSmsStatus);
  const setSmsInboxOpen = useRentalStore((state) => state.setSmsInboxOpen);
  const [filter, setFilter] = useState<"Pending" | "All">("Pending");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [action, setAction] = useState<ReviewAction | null>(null);
  const [reason, setReason] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const items = submissions.filter((submission) => filter === "All" || submission.status === "Pending Admin Review");
  const selected = submissions.find((submission) => submission.id === selectedId) ?? null;

  function commitReview(submission: ListingSubmission) {
    if (!action || !reason.trim() || !confirmed) return;
    const status = action === "Approve" ? "Approved" : action === "Reject" ? "Rejected" : "Corrections Requested";
    reviewListing(submission.id, status, reason.trim());
    const message = action === "Approve"
      ? `আপনার “${submission.title}” লিস্টিং অ্যাডমিন অনুমোদন করেছেন এবং Explore-এ প্রকাশিত হয়েছে।`
      : action === "Reject"
        ? `আপনার “${submission.title}” লিস্টিং অনুমোদিত হয়নি। কারণ: ${reason.trim()}`
        : `“${submission.title}” লিস্টিংয়ে সংশোধন প্রয়োজন। কারণ: ${reason.trim()}`;
    const smsId = `sms-listing-${Date.now()}`;
    addSmsMessage({ id: smsId, event: "listing-update", recipient: submission.ownerPhone, title: "লিস্টিং পর্যালোচনার আপডেট", message, status: "Sending", createdAt: "এইমাত্র" });
    setSmsInboxOpen(true);
    window.setTimeout(() => updateSmsStatus(smsId, "Sent"), 900);
    setAction(null);
    setReason("");
    setConfirmed(false);
    if (action === "Approve" || action === "Reject") setSelectedId(null);
  }

  return (
    <>
      <div className="admin-page-title"><div><span className="eyebrow">Marketplace operations</span><h1>Listing Reviews</h1><p>Review owner, equipment condition, price and guided photos before publishing.</p></div><VerificationBadge status="Verified" compact /></div>
      <section className="admin-panel listing-review-panel">
        <div className="listing-review-toolbar">
          <div className="worklist-tabs"><button type="button" className={filter === "Pending" ? "worklist-tab active" : "worklist-tab"} onClick={() => setFilter("Pending")}>Pending review · {submissions.filter((item) => item.status === "Pending Admin Review").length}</button><button type="button" className={filter === "All" ? "worklist-tab active" : "worklist-tab"} onClick={() => setFilter("All")}>All submissions · {submissions.length}</button></div>
        </div>
        {items.length ? <div className="listing-review-table">
          <div className="worklist-table-head"><span>Listing</span><span>Owner</span><span>Category</span><span>Submitted</span><span>Status</span><span /></div>
          {items.map((item) => <article className="worklist-row listing-review-row" key={item.id}>
            <button type="button" className="worklist-task-main" onClick={() => setSelectedId(item.id)}><span className="priority-dot high" /><span><strong>{item.title}</strong><small>{item.id} · {item.brand} {item.model}</small></span></button>
            <span className="worklist-user">{item.owner}</span><span className="worklist-item">{item.category}</span><time>{item.createdAt.replace("T", " ")}</time>
            <span className={`listing-review-status ${item.status === "Approved" ? "approved" : item.status === "Rejected" ? "rejected" : item.status === "Corrections Requested" ? "corrections" : ""}`}>{item.status}</span>
            <button type="button" className="worklist-action" onClick={() => setSelectedId(item.id)}>Review</button>
          </article>)}
        </div> : <div className="worklist-empty"><Clock3 size={21} /><strong>এখনো কোনো লিস্টিং জমা হয়নি</strong><span>Verified owner হিসেবে লিস্টিং জমা দিলে এখানে ম্যানুয়াল পর্যালোচনায় আসবে।</span></div>}
      </section>

      {selected ? (
        <>
          <button className="drawer-backdrop" type="button" aria-label="Close listing review" onClick={() => setSelectedId(null)} />
          <aside className="listing-review-drawer" aria-label={`Review ${selected.title}`}>
            <div className="task-detail-head"><div><span className="sms-kicker">B5.2 · MANUAL REVIEW</span><h2>{selected.title}</h2></div><button type="button" aria-label="Close listing review" onClick={() => setSelectedId(null)}><X size={18} /></button></div>
            <div className="listing-review-drawer-body">
              <div className="listing-review-owner"><span className="owner-avatar">{selected.owner[0]}</span><span><strong>{selected.owner}</strong><small>{selected.ownerPhone} · verified owner</small></span><VerificationBadge status="Verified" compact /></div>
              <div className="listing-review-photo-grid">{selected.photos.map((photo) => <figure key={photo.slot}><div style={{ backgroundImage: `url("${photo.dataUrl}")` }} /><figcaption>{photo.slot}</figcaption></figure>)}</div>
              <div className="listing-review-details">
                <h3>Item details</h3>
                <dl><div><dt>Brand / Model</dt><dd>{selected.brand} {selected.model}</dd></div><div><dt>Category</dt><dd>{selected.category}</dd></div><div><dt>Condition</dt><dd>{selected.condition}</dd></div><div><dt>Description</dt><dd>{selected.description}</dd></div><div><dt>Accessories</dt><dd>{selected.accessories || "Not specified"}</dd></div><div><dt>Specifications</dt><dd>{selected.specifications || "Not specified"}</dd></div></dl>
                <h3>Rent and deposit</h3>
                <dl><div><dt>Daily rent</dt><dd>{formatTaka(selected.dailyRent)} / day</dd></div><div><dt>Allowed rental</dt><dd>{selected.minimumDays}–{selected.maximumDays} days</dd></div><div><dt>Estimated item value</dt><dd>{formatTaka(selected.estimatedValue)}</dd></div><div><dt>Owner-selected deposit</dt><dd>{formatTaka(selected.deposit)} · subject to platform rules and owner confirmation</dd></div><div><dt>Available days</dt><dd>{selected.availableDays.join(", ")}</dd></div></dl>
                <p className="listing-review-time">Submitted {selected.createdAt.replace("T", " ")} · Pickup: Mirpur, Dhaka</p>
                {selected.adminReason ? <div className="listing-review-reason"><strong>Last review note</strong><p>{selected.adminReason}</p></div> : null}
              </div>
            </div>
            {selected.status === "Pending Admin Review" || selected.status === "Corrections Requested" ? <div className="listing-review-actions"><button type="button" className="identity-action approve" onClick={() => { setAction("Approve"); setConfirmed(false); }}>Approve</button><button type="button" className="identity-action reject" onClick={() => { setAction("Reject"); setConfirmed(false); }}>Reject</button><button type="button" className="identity-action resubmit" onClick={() => { setAction("Request Corrections"); setConfirmed(false); }}>Request Corrections</button></div> : <div className="listing-review-final"><BadgeCheck size={15} /> {selected.status}{selected.status === "Approved" ? " · Published to Explore" : ""}</div>}
          </aside>
        </>
      ) : null}

      {action && selected ? (
        <>
          <button className="drawer-backdrop modal-overlay" type="button" aria-label="Close confirmation" onClick={() => setAction(null)} />
          <section className="confirmation-modal" role="dialog" aria-modal="true" aria-label={`${action} listing confirmation`}>
            <span className={`confirmation-icon ${action.toLowerCase().replace(" ", "-")}`}>{action === "Approve" ? <CheckCircle2 size={21} /> : action === "Reject" ? <XCircle size={21} /> : <ShieldAlert size={21} />}</span>
            <h2>{action === "Approve" ? "Approve and publish listing?" : action === "Reject" ? "Reject this listing?" : "Request listing corrections?"}</h2>
            <p>{action === "Approve" ? "The listing becomes visible in Explore immediately after approval." : "A clear reason is required and will be sent to the owner."}</p>
            <label><span>Review reason <strong>Required</strong></span><textarea value={reason} onChange={(event) => setReason(event.target.value)} placeholder={action === "Approve" ? "Photos and item details match the listing." : "Describe what must be changed or why it cannot be approved."} /></label>
            <label className="confirmation-check"><input type="checkbox" checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)} /><span>I reviewed the photos, condition, rent, value and deposit.</span></label>
            <div className="confirmation-actions"><button className="button button-outline" type="button" onClick={() => setAction(null)}>Cancel</button><button className={`button ${action === "Reject" ? "button-danger" : "button-primary"}`} type="button" disabled={!reason.trim() || !confirmed} onClick={() => commitReview(selected)}>{action}</button></div>
          </section>
        </>
      ) : null}
    </>
  );
}
