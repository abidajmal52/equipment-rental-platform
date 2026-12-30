"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, ArrowRight, Camera, Check, CheckCircle2, Clock3, LockKeyhole, MapPin, Phone, Upload } from "lucide-react";
import { PaymentHoldStatus } from "@/components/payment-ui";
import { formatTaka } from "@/lib/format";
import { compressImage } from "@/lib/image";
import { formatBangladeshDateTime, formatBangladeshDateTimeInput, isReturnLate, parseBangladeshDateTimeInput, scheduledReturnAt } from "@/lib/rental-time";
import { useRentalStore } from "@/lib/store";
import type { HandoverChecklistItem, ReturnOutcome } from "@/lib/data";

const subscribeToHydration = () => () => {};

const outcomes: Array<{ value: ReturnOutcome; description: string }> = [
  { value: "All fine", description: "সব চেক পাস; return verified এবং manual settlement queue-তে যাবে।" },
  { value: "New damage", description: "নতুন ক্ষতি নথিবদ্ধ; admin ফোনে review না করা পর্যন্ত financial state অপরিবর্তিত থাকবে।" },
  { value: "Part missing", description: "কোনো accessory বা অংশ পাওয়া যায়নি; admin phone review প্রয়োজন।" },
  { value: "Late", description: "এক ঘণ্টার grace period-এর পর ফেরত; admin phone review প্রয়োজন।" },
];

async function readCapture(file: File) {
  if (!file.type.startsWith("image/")) throw new Error("শুধু ছবির ফাইল আপলোড করুন।");
  if (file.size > 15 * 1024 * 1024) throw new Error("ছবিটি ১৫ MB-এর কম হতে হবে।");
  return compressImage(file);
}

function checkComplete(item: HandoverChecklistItem) {
  return item.answer === "Yes" || (item.answer === "No" && Boolean(item.issuePhoto) && Boolean(item.issueNote?.trim()));
}

export function BookingReturnView({ bookingId }: { bookingId: string }) {
  const bookings = useRentalStore((state) => state.bookings);
  const payments = useRentalStore((state) => state.payments);
  const records = useRentalStore((state) => state.handoverRecords);
  const role = useRentalStore((state) => state.role);
  const renterName = useRentalStore((state) => state.verificationName);
  const startReturn = useRentalStore((state) => state.startReturn);
  const setAnswer = useRentalStore((state) => state.setReturnChecklistAnswer);
  const updateIssue = useRentalStore((state) => state.updateReturnIssue);
  const capturePhoto = useRentalStore((state) => state.captureReturnPhoto);
  const recordOutcome = useRentalStore((state) => state.recordReturnOutcome);
  const addSmsMessage = useRentalStore((state) => state.addSmsMessage);
  const updateSmsStatus = useRentalStore((state) => state.updateSmsStatus);
  const setSmsInboxOpen = useRentalStore((state) => state.setSmsInboxOpen);
  const mounted = useSyncExternalStore(subscribeToHydration, () => true, () => false);
  const booking = bookings.find((item) => item.id === bookingId);
  const record = records[bookingId];
  const payment = payments.find((item) => item.bookingId === bookingId);
  const isOwner = role === "Owner" && booking?.owner === "Karim Ahmed";
  const isRenter = role === "Renter" && booking?.renterName === renterName;
  const allowed = isOwner || isRenter;
  const [location, setLocation] = useState<string | null>(null);
  const [reportedAt, setReportedAt] = useState<string | null>(null);
  const [actionError, setActionError] = useState("");
  const [photoError, setPhotoError] = useState("");

  if (!booking && !mounted) return <main className="page-wrap inner-page"><p>ফেরতের তথ্য লোড হচ্ছে…</p></main>;
  if (!booking) {
    return <main className="page-wrap inner-page narrow-page"><section className="booking-not-found"><h1>Booking not found</h1><Link href="/bookings" className="button button-outline"><ArrowLeft size={15} /> My Bookings</Link></section></main>;
  }
  if (!allowed) {
    return <main className="page-wrap inner-page narrow-page"><section className="booking-not-found"><LockKeyhole size={20} /><h1>Return access restricted</h1><p>শুধু এই booking-এর Owner ও Renter return যাচাই করতে পারবেন। এখানে কোনো NID তথ্য দেখানো হয় না।</p><Link href="/bookings" className="button button-outline">My Bookings</Link></section></main>;
  }

  const activeBooking = booking;
  const locationValue = location ?? activeBooking.pickupAddress ?? activeBooking.location;
  const reportedAtValue = reportedAt ?? (mounted ? formatBangladeshDateTimeInput(new Date()) : "");
  const dueAt = scheduledReturnAt(activeBooking);
  const parsedReportedAt = parseBangladeshDateTimeInput(reportedAtValue);
  const latePreview = parsedReportedAt ? isReturnLate(activeBooking, parsedReportedAt) : null;
  const returnItems = record?.returnChecklistItems ?? [];
  const answered = returnItems.filter(checkComplete).length;
  const photoCount = record?.photoSlots.filter((slot) => Boolean(record.returnPhotos?.[slot])).length ?? 0;
  const photosComplete = Boolean(record?.photoSlots.length) && photoCount === record.photoSlots.length;
  const checksComplete = returnItems.length > 0 && returnItems.every(checkComplete);
  const allFineAllowed = checksComplete && photosComplete && returnItems.every((item) => item.answer === "Yes") && !record?.returnLate;
  const canChooseOutcome = isOwner && checksComplete && photosComplete && !record?.returnOutcome;

  function sendReturnSms(outcome: ReturnOutcome, recipient: string, recipientRole: string) {
    const id = `sms-return-${bookingId}-${recipientRole}-${crypto.randomUUID()}`;
    const completed = outcome === "All fine";
    const message = completed
      ? `${bookingId}-এর ${activeBooking.listing} ফেরত যাচাই সম্পন্ন। Return Verified; owner settlement admin-এর manual review-এ থাকবে।`
      : `${bookingId}-এর ফেরতে “${outcome}” চিহ্নিত হয়েছে। অনুগ্রহ করে Help & Support-এর ফোন সহায়তা সময়ে booking reference দিয়ে যোগাযোগ করুন।`;
    addSmsMessage({
      id,
      event: "return-update",
      recipient: `${recipient} · ${recipientRole}`,
      title: completed ? "ফেরত যাচাই সম্পন্ন" : "ফেরত review প্রয়োজন",
      message,
      status: "Sending",
      createdAt: "এইমাত্র",
    });
    setSmsInboxOpen(true);
    window.setTimeout(() => updateSmsStatus(id, "Sent"), 900);
  }

  function submitReturnStart() {
    setActionError("");
    if (!parsedReportedAt || latePreview === null) {
      setActionError("ফেরতের সময় ও বুকিংয়ের নির্ধারিত সময় যাচাই করা যায়নি। তারিখ ও সময় আবার দিন।");
      return;
    }
    if (!startReturn(bookingId, locationValue, parsedReportedAt.toISOString())) {
      setActionError("Return শুরু করা যায়নি। Active Rental, Paid status, location এবং বর্তমান সময় যাচাই করুন।");
    }
  }

  function submitOutcome(outcome: ReturnOutcome) {
    setActionError("");
    if (outcome === "All fine" && !allFineAllowed) {
      setActionError("All fine বেছে নিতে সব চেক Yes হতে হবে এবং return এক ঘণ্টার grace period-এর মধ্যে হতে হবে।");
      return;
    }
    if (!recordOutcome(bookingId, outcome)) {
      setActionError("সব return check ও original angle-এর ছবি সম্পন্ন করে আবার চেষ্টা করুন।");
      return;
    }
    sendReturnSms(outcome, activeBooking.renterName ?? renterName, "Renter");
    sendReturnSms(outcome, activeBooking.owner, "Owner");
  }

  function handleUpload(file: File | undefined, save: (dataUrl: string) => void) {
    if (!file) return;
    setPhotoError("");
    void readCapture(file)
      .then(save)
      .catch((error: unknown) => setPhotoError(error instanceof Error ? error.message : "ছবিটি প্রস্তুত করা যায়নি। আবার চেষ্টা করুন।"));
  }

  const returnStarted = Boolean(record?.returnStartedAt);
  const completed = activeBooking.status === "Completed" && record?.returnOutcome === "All fine";
  const flagged = Boolean(record?.returnOutcome && record.returnOutcome !== "All fine");
  const frozen = Boolean(record?.returnOutcome);

  return (
    <main className="page-wrap inner-page return-page">
      <Link className="booking-back-link" href={`/bookings/${bookingId}`}><ArrowLeft size={15} /> Booking details</Link>
      <header className="return-page-heading">
        <div><span className="eyebrow">E4.1 · E4.2 · Booking {activeBooking.id}</span><h1>নিরাপদে সরঞ্জাম ফেরত</h1><p>হস্তান্তরের একই checklist ও photo angle দিয়ে পণ্য যাচাই করুন। কোনো অর্থ স্বয়ংক্রিয়ভাবে refund বা settle হবে না।</p></div>
        <span className={`booking-status-badge ${activeBooking.status.toLowerCase().replaceAll(" ", "-")}`}>{completed ? "Completed · Return Verified" : flagged ? `Return flagged · ${record?.returnOutcome}` : activeBooking.status}</span>
      </header>

      {!record?.startedAt ? (
        <section className="return-state-card warning"><AlertTriangle size={19} /><div><h2>Handover custody record পাওয়া যায়নি</h2><p>Return শুরু করার আগে একই booking-এর dual-Agree handover record থাকতে হবে।</p><Link href={`/bookings/${bookingId}/handover`}>Handover record দেখুন <ArrowRight size={14} /></Link></div></section>
      ) : null}

      {activeBooking.status === "Active rental" && !returnStarted ? (
        isRenter ? (
          <section className="booking-detail-card return-start-card">
            <div className="booking-section-title"><MapPin size={17} /><h2>ফেরতের স্থান ও সময় নিশ্চিত করুন</h2></div>
            <p>Owner-এর সঙ্গে সরাসরি pickup-only return-এর স্থান নিশ্চিত করুন। নির্ধারিত ফেরত সময়ের পর <strong>১ ঘণ্টা grace period</strong> আছে।</p>
            <div className="return-start-fields">
              <label><span>ফেরতের স্থান</span><input value={locationValue} maxLength={120} onChange={(event) => setLocation(event.target.value)} placeholder="যেমন: Mirpur, Dhaka" /></label>
              <label><span>ফেরত দেওয়ার তারিখ ও সময় (Bangladesh time)</span><input type="datetime-local" value={reportedAtValue} onChange={(event) => setReportedAt(event.target.value)} /></label>
            </div>
            <div className={`return-time-indicator${latePreview ? " late" : latePreview === false ? " on-time" : ""}`}>
              <Clock3 size={17} />
              <span>
                {latePreview === null
                  ? "নির্ধারিত ফেরত সময় পাওয়া যায়নি।"
                  : latePreview
                    ? "Late return · ১ ঘণ্টার grace period পেরিয়েছে"
                    : "On time · ১ ঘণ্টার grace period-এর মধ্যে"}
                {dueAt ? <small>নির্ধারিত সময়: {formatBangladeshDateTime(dueAt.toISOString())} · অতিরিক্ত ১ ঘণ্টা grace</small> : null}
              </span>
            </div>
            {actionError ? <p className="return-action-error" role="alert">{actionError}</p> : null}
            <button className="button button-primary" type="button" disabled={!record?.startedAt || !locationValue.trim() || !reportedAtValue || latePreview === null} onClick={submitReturnStart}>Start Return <ArrowRight size={15} /></button>
          </section>
        ) : (
          <section className="return-state-card"><Clock3 size={18} /><div><h2>Renter-এর return confirmation অপেক্ষমাণ</h2><p>Renter স্থান ও ফেরতের সময় নিশ্চিত করলে Owner একই checklist দিয়ে পরিদর্শন শুরু করতে পারবেন।</p></div></section>
        )
      ) : null}

      {returnStarted && record ? (
        <>
          <section className={`return-state-card${completed ? " success" : flagged ? " warning" : ""}`}>
            {completed ? <CheckCircle2 size={19} /> : flagged ? <AlertTriangle size={19} /> : <Clock3 size={19} />}
            <div>
              <h2>{completed ? "Completed · Return Verified" : flagged ? `Return outcome: ${record.returnOutcome}` : "Return inspection in progress"}</h2>
              <p>
                ফেরতের স্থান: <strong>{record.returnLocation}</strong> · রিপোর্ট করা সময়: <strong>{record.returnReportedAt ? formatBangladeshDateTime(record.returnReportedAt) : "—"}</strong>
                {" · "}{record.returnLate ? "১ ঘণ্টার grace period পেরিয়েছে" : "On time · ১ ঘণ্টার grace period-এর মধ্যে"}
              </p>
              {flagged ? <Link href="/help" className="return-support-link"><Phone size={15} /> ফোনে dispute support · Help & Support <ArrowRight size={14} /></Link> : null}
            </div>
          </section>

          {payment ? <PaymentHoldStatus payment={payment} /> : null}

          {!frozen ? (
            <section className="booking-detail-card return-inspection-card">
              <div className="return-section-heading"><div><span className="eyebrow">E4.2 · Same check again</span><h2>Handover-এর একই condition checklist</h2><p>প্রতিটি প্রশ্নে আগের handover record-এর একই label ব্যবহার করুন। No হলে নতুন issue photo ও note দিন।</p></div><span className={`handover-completion-count${checksComplete && photosComplete ? " complete" : ""}`}>{answered}/{returnItems.length} checks · {photoCount}/{record.photoSlots.length} photos</span></div>
              {isOwner ? (
                <>
                  <ol className="handover-checklist return-checklist">
                    {returnItems.map((item, index) => (
                      <li className={`handover-check-item${checkComplete(item) ? " complete" : ""}`} key={item.id}>
                        <div className="handover-check-top"><span className="handover-check-number">{index + 1}</span><strong>{item.label}</strong><div className="handover-answer-actions"><button type="button" className={item.answer === "Yes" ? "selected" : ""} onClick={() => setAnswer(bookingId, item.id, "Yes")}>Yes</button><button type="button" className={item.answer === "No" ? "selected no" : ""} onClick={() => setAnswer(bookingId, item.id, "No")}>No</button></div></div>
                        {item.answer === "No" ? <div className="handover-issue-fields"><label className="handover-note-field"><span>Return issue note <em>Required</em></span><textarea value={item.issueNote ?? ""} maxLength={240} placeholder="নতুন ক্ষতি বা অনুপস্থিত অংশ লিখুন" onChange={(event) => updateIssue(bookingId, item.id, "issueNote", event.target.value)} /></label><label className="handover-upload-control"><input type="file" accept="image/*" capture="environment" aria-label={`Return issue photo for ${item.label}`} onChange={(event) => { const file = event.currentTarget.files?.[0]; event.currentTarget.value = ""; handleUpload(file, (photo) => updateIssue(bookingId, item.id, "issuePhoto", photo)); }} />{item.issuePhoto ? <span className="handover-photo-preview" style={{ backgroundImage: `url("${item.issuePhoto}")` }} role="img" aria-label={`Return issue photo: ${item.label}`} /> : <span><Camera size={16} /> Issue photo required</span>}</label></div> : null}
                      </li>
                    ))}
                  </ol>
                  <div className="return-photo-grid">
                    {record.photoSlots.map((slot) => {
                      const returnedPhoto = record.returnPhotos?.[slot];
                      const handoverPhoto = record.handoverPhotos[slot];
                      return <article className="handover-photo-comparison" key={slot}><h3>{slot}</h3><div className="handover-photo-pair"><div><span>Handover</span>{handoverPhoto ? <div className="handover-photo-image" style={{ backgroundImage: `url("${handoverPhoto}")` }} role="img" aria-label={`${slot} at handover`} /> : <div className="handover-photo-empty"><Camera size={19} /><small>Handover photo unavailable</small></div>}</div><div><span>Return now</span>{returnedPhoto ? <div className="handover-photo-image" style={{ backgroundImage: `url("${returnedPhoto}")` }} role="img" aria-label={`${slot} at return`} /> : <div className="handover-photo-empty"><Camera size={19} /><small>Photo required</small></div>}</div></div><label className="handover-upload-control"><input type="file" accept="image/*" capture="environment" aria-label={`Take or upload ${slot} return photo`} onChange={(event) => { const file = event.currentTarget.files?.[0]; event.currentTarget.value = ""; handleUpload(file, (photo) => capturePhoto(bookingId, slot, photo)); }} />{returnedPhoto ? <span><Camera size={15} /> Retake / replace photo</span> : <span><Upload size={15} /> Take or upload photo</span>}</label></article>;
                    })}
                  </div>
                  {photoError ? <p className="return-action-error" role="alert">{photoError}</p> : null}
                  <div className="return-outcome-section">
                    <div className="return-section-heading"><div><span className="eyebrow">E4.4 · Owner records result</span><h2>Return-এর ফলাফল বেছে নিন</h2><p>সব check এবং সব original-angle return photo সম্পন্ন হলে ফলাফল append-only Custody Log-এ যুক্ত হবে।</p></div><span className="handover-immutable-badge"><LockKeyhole size={13} /> Read-only after submit</span></div>
                    <div className="return-outcome-grid">{outcomes.map(({ value, description }) => <button type="button" key={value} className={`return-outcome-option${value === "All fine" ? " all-fine" : value === "Late" ? " late" : " flagged"}`} disabled={!canChooseOutcome || (value === "All fine" && !allFineAllowed)} onClick={() => submitOutcome(value)}><strong>{value === "All fine" ? <CheckCircle2 size={17} /> : value === "Late" ? <Clock3 size={17} /> : <AlertTriangle size={17} />}{value}</strong><span>{description}</span></button>)}</div>
                    {actionError ? <p className="return-action-error" role="alert">{actionError}</p> : null}
                    <p className="return-outcome-hint">{!checksComplete ? `${returnItems.length - answered} checklist item(s) need a complete Yes/No answer.` : !photosComplete ? `${record.photoSlots.length - photoCount} return photo(s) remain.` : !allFineAllowed ? "All fine বন্ধ আছে: কোনো No answer বা late return থাকলে flagged result বেছে নিন." : "সব inspection ধাপ শেষ; Owner একটি return outcome রেকর্ড করতে পারবেন."}</p>
                  </div>
                </>
              ) : (
                <div className="return-renter-waiting"><Clock3 size={18} /><span>Owner return checklist, handover-এর একই photo angle এবং final outcome রেকর্ড করবেন।</span></div>
              )}
            </section>
          ) : (
            <section className="booking-detail-card return-final-card">
              <div className="booking-section-title">{completed ? <CheckCircle2 size={17} /> : <AlertTriangle size={17} />}<h2>{completed ? "Return verified · Manual settlement pending" : "Phone-based dispute review required"}</h2></div>
              <p>{completed ? "Return completion immutable record-এ যোগ হয়েছে। Admin manual settlement task তৈরি হয়েছে; কোনো payout বা refund স্বয়ংক্রিয়ভাবে করা হয়নি।" : "Deposit ও payment state অপরিবর্তিত আছে। Booking reference উল্লেখ করে Help & Support-এর ফোন সহায়তা সময়ে operations team-এর সঙ্গে কথা বলুন।"}</p>
              {flagged ? <Link href="/help" className="button button-outline"><Phone size={15} /> ফোনে dispute support · 9 AM–9 PM</Link> : null}
              <div className="return-total-summary"><span>Booking total</span><strong>{formatTaka(activeBooking.totalAmountSnapshot ?? activeBooking.totalAmountPayable ?? activeBooking.price)}</strong></div>
            </section>
          )}
        </>
      ) : null}

      {record?.logs.length ? (
        <section className="handover-panel handover-custody-log return-custody-log">
          <div className="handover-panel-heading"><div><span className="eyebrow">E5.3 · E5.6 · Append-only</span><h2>Custody Log</h2><p>Handover এবং return-এর প্রতিটি ঘটনা স্থায়ী read-only record।</p></div><span className="handover-immutable-badge"><LockKeyhole size={13} /> Immutable Record — No Edit or Delete</span></div>
          <ol className="handover-log-timeline">{record.logs.map((entry) => <li key={entry.id} className={entry.type === "Identity mismatch" || entry.type === "Return flagged" ? "mismatch" : ""}><span className="handover-log-dot">{entry.type === "Return completed" || entry.type === "Custody transferred" ? <Check size={13} /> : entry.type === "Identity mismatch" || entry.type === "Return flagged" ? <AlertTriangle size={13} /> : <MapPin size={13} />}</span><div className="handover-log-entry"><div className="handover-log-title"><strong>{entry.type}{entry.returnOutcome ? ` · ${entry.returnOutcome}` : ""}</strong><time>{formatBangladeshDateTime(entry.at)}</time></div><div className="handover-log-facts"><div><span>Giver</span><strong>{entry.giver}</strong></div><div><span>Taker</span><strong>{entry.taker}</strong></div><div><span>Area / place</span><strong>{entry.areaPlace}</strong></div></div><p>{entry.checkSummary}</p></div></li>)}</ol>
          <p className="handover-log-lock-note"><LockKeyhole size={13} /> নতুন record শুধু append হয়; edit বা delete action নেই।</p>
        </section>
      ) : null}
    </main>
  );
}
