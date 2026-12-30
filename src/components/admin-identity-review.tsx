"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BadgeCheck, CheckCircle2, RotateCcw, ShieldAlert, ShieldCheck, XCircle } from "lucide-react";
import { NidMockCard } from "@/components/nid-mock-card";
import { VerificationBadge } from "@/components/verification-badge";
import { useRentalStore } from "@/lib/store";

type ActionType = "Approve" | "Reject" | "Request Resubmission";

export function AdminIdentityReview() {
  const role = useRentalStore((state) => state.role);
  const name = useRentalStore((state) => state.verificationName);
  const maskedNid = useRentalStore((state) => state.maskedNid);
  const dob = useRentalStore((state) => state.nidDob);
  const consent = useRentalStore((state) => state.consentAccepted);
  const status = useRentalStore((state) => state.verificationStatus);
  const timestamp = useRentalStore((state) => state.submissionTimestamp);
  const setStatus = useRentalStore((state) => state.setVerificationStatus);
  const addSmsMessage = useRentalStore((state) => state.addSmsMessage);
  const setSmsInboxOpen = useRentalStore((state) => state.setSmsInboxOpen);
  const updateSmsStatus = useRentalStore((state) => state.updateSmsStatus);
  const addAuditEvent = useRentalStore((state) => state.addAuditEvent);
  const [action, setAction] = useState<ActionType | null>(null);
  const [reason, setReason] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const auditRecorded = useRef(false);

  useEffect(() => {
    if (role !== "Admin" || auditRecorded.current) return;
    addAuditEvent({
      category: "Identity",
      event: "Admin viewed identity documents",
      actor: "Admin · System Admin",
      reference: "ID-Rafi Ahmed",
      summary: "Authorized manual-review screen opened masked NID details and mock document previews.",
    });
    auditRecorded.current = true;
  }, [addAuditEvent, role]);

  function executeAction() {
    if (!reason.trim()) return;
    const nextStatus = action === "Approve" ? "Verified" : action === "Reject" ? "Rejected" : "Pending";
    setStatus(nextStatus, reason.trim());
    const id = `sms-admin-${Date.now()}`;
    const message =
      action === "Approve"
        ? "আপনার পরিচয় যাচাই অনুমোদিত হয়েছে। এখন Verified badge সক্রিয় রয়েছে।"
        : action === "Reject"
          ? `পরিচয় যাচাই বাতিল হয়েছে। কারণ: ${reason.trim()}`
          : `পরিচয় যাচাইয়ে দস্তাবেজ পুনরায় জমা দিতে হবে। কারণ: ${reason.trim()}`;
    addSmsMessage({ id, event: "identity-update", recipient: "+880 1712 345 428", title: "পরিচয় যাচাই আপডেট", message, status: "Sending", createdAt: "এইমাত্র" });
    setSmsInboxOpen(true);
    window.setTimeout(() => updateSmsStatus(id, "Sent"), 900);
    setAction(null);
    setReason("");
  }

  if (role !== "Admin") {
    return <section className="booking-not-found admin-nid-denied"><ShieldAlert size={20} /><h1>Access Denied</h1><p>NID documents and identity details are restricted to an authorized Admin demo role.</p><Link className="button button-outline" href="/admin">Return to Admin dashboard</Link></section>;
  }

  return (
    <>
      <div className="admin-page-title"><div><span className="eyebrow">Manual identity review</span><h1>Identity Verification</h1><p>Review submitted identity information before changing a user’s trust status.</p></div><VerificationBadge status={status} /></div>
      <section className="identity-review">
        <div className="identity-review-docs">
          <div className="identity-review-header"><div><span className="eyebrow">Submitted documents</span><h2>{name}</h2></div><span className="submission-timestamp">{timestamp ?? "30 December 2026, ২:২০ PM"}</span></div>
          <div className="identity-document-grid"><div><span>NID Front</span><NidMockCard side="front" /></div><div><span>NID Back</span><NidMockCard side="back" /></div><div><span>Live selfie</span><div className="live-selfie-mock"><div className="selfie-silhouette">R</div><span>Demo selfie preview</span></div></div></div>
        </div>
        <aside className="identity-review-side">
          <div className="identity-user"><div className="identity-avatar">RA</div><div><strong>{name}</strong><span>+880 1712 345 428 · Renter</span></div><ShieldCheck size={18} /></div>
          <dl className="identity-detail-list">
            <div><dt>Full Name</dt><dd>{name}</dd></div>
            <div><dt>Masked NID Number</dt><dd>{maskedNid}</dd></div>
            <div><dt>Date of Birth</dt><dd>{dob}</dd></div>
            <div><dt>Consent status</dt><dd>{consent ? "Accepted · সক্রিয়" : "Missing"}</dd></div>
            <div><dt>Review mode</dt><dd>Manual admin only</dd></div>
          </dl>
          <div className="admin-review-status"><BadgeCheck size={15} /><span><strong>Awaiting manual administrator review</strong><small>No OCR or EC API result is used.</small></span></div>
          <div className="identity-actions">
            <button className="identity-action approve" type="button" onClick={() => { setAction("Approve"); setConfirmed(false); }}><CheckCircle2 size={15} /> Approve</button>
            <button className="identity-action reject" type="button" onClick={() => { setAction("Reject"); setConfirmed(false); }}><XCircle size={15} /> Reject</button>
            <button className="identity-action resubmit" type="button" onClick={() => { setAction("Request Resubmission"); setConfirmed(false); }}><RotateCcw size={15} /> Request Resubmission</button>
          </div>
        </aside>
      </section>

      {action ? (
        <>
          <button className="drawer-backdrop" type="button" aria-label="Close confirmation" onClick={() => setAction(null)} />
          <aside className="confirmation-modal" role="dialog" aria-modal="true" aria-label={`${action} confirmation`}>
            <span className={`confirmation-icon ${action.toLowerCase().replace(" ", "-")}`}><ShieldAlert size={21} /></span>
            <h2>{action === "Approve" ? "Verify this identity?" : action === "Reject" ? "Reject this identity?" : "Request resubmission?"}</h2>
            <p>{action === "Approve" ? "This adds a Verified badge to the renter." : "This action records a mandatory administrative reason."}</p>
            <label><span>Reason <strong>Required</strong></span><textarea value={reason} onChange={(event) => setReason(event.target.value)} placeholder={action === "Approve" ? "NID and selfie match after manual review." : "Explain why the submission is not acceptable."} /></label>
            <label className="confirmation-check"><input type="checkbox" checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)} /><span>I confirm this decision is based on the submitted documents.</span></label>
            <div className="confirmation-actions"><button className="button button-outline" type="button" onClick={() => setAction(null)}>Cancel</button><button className={`button ${action === "Reject" ? "button-danger" : "button-primary"}`} type="button" disabled={!reason.trim() || !confirmed} onClick={executeAction}>{action}</button></div>
          </aside>
        </>
      ) : null}
    </>
  );
}
