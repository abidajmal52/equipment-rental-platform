"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  AlertTriangle, ArrowLeft, ArrowRight, BadgeCheck, Camera, Check,
  CheckCircle2, Clock3, LockKeyhole, MapPin, ShieldCheck, Upload,
} from "lucide-react";
import { PaymentHoldStatus } from "@/components/payment-ui";
import { VerificationBadge } from "@/components/verification-badge";
import { listings } from "@/lib/data";
import { compressImage } from "@/lib/image";
import { useRentalStore } from "@/lib/store";

const subscribeToHydration = () => () => {};

const checklistByCategory: Record<string, string[]> = {
  Cameras: ["Lens and focus", "Screen and viewfinder", "Battery condition", "Charger and cable", "Memory card slot", "Camera body and visible marks"],
  Laptops: ["Display and pixels", "Keyboard and trackpad", "Battery and charging", "Ports and connections", "Charger and cable", "Body, hinges and existing marks"],
  "Audio equipment": ["Microphone and receiver", "Audio connection and output", "Battery and charging", "Cables and adapters", "Included accessories", "Body and visible marks"],
  Projectors: ["Lens and focus", "Projected image", "Ports and connections", "Remote control", "Power cable and fan", "Body and visible marks"],
  Tools: ["Chuck and included bits", "Trigger and speed settings", "Battery condition", "Charger and cable", "Safety guard and lock", "Tool body and visible marks"],
};

const defaultChecklist = ["Power and controls", "Screen or main output", "Battery and charging", "Ports and connections", "Included accessories", "Body and visible marks"];

function localDateKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function readableTimestamp(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Dhaka",
  }).format(new Date(value));
}

function ActiveRentalTimer({ startedAt }: { startedAt: string }) {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const update = () => setElapsed(Math.max(0, Math.floor((Date.now() - Date.parse(startedAt)) / 1000)));
    update();
    const interval = window.setInterval(update, 1000);
    return () => window.clearInterval(interval);
  }, [startedAt]);
  const hours = String(Math.floor(elapsed / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((elapsed % 3600) / 60)).padStart(2, "0");
  const seconds = String(elapsed % 60).padStart(2, "0");
  return <strong className="handover-active-timer">{hours}:{minutes}:{seconds}</strong>;
}

async function readCapture(file: File) {
  if (!file.type.startsWith("image/")) throw new Error("শুধু ছবির ফাইল আপলোড করুন।");
  if (file.size > 15 * 1024 * 1024) throw new Error("ছবিটি ১৫ MB-এর কম হতে হবে।");
  return compressImage(file);
}

export function BookingHandoverView({ bookingId }: { bookingId: string }) {
  const bookings = useRentalStore((state) => state.bookings);
  const payments = useRentalStore((state) => state.payments);
  const publishedListings = useRentalStore((state) => state.publishedListings);
  const handoverRecords = useRentalStore((state) => state.handoverRecords);
  const role = useRentalStore((state) => state.role);
  const renterName = useRentalStore((state) => state.verificationName);
  const maskedNid = useRentalStore((state) => state.maskedNid);
  const workTasks = useRentalStore((state) => state.workTasks);
  const initializeHandover = useRentalStore((state) => state.initializeHandover);
  const setFaceCardStatus = useRentalStore((state) => state.setHandoverFaceCardStatus);
  const setChecklistAnswer = useRentalStore((state) => state.setHandoverChecklistAnswer);
  const updateIssue = useRentalStore((state) => state.updateHandoverIssue);
  const setTestConfirmed = useRentalStore((state) => state.setHandoverTestConfirmed);
  const capturePhoto = useRentalStore((state) => state.captureHandoverPhoto);
  const agreeToHandover = useRentalStore((state) => state.agreeToHandover);
  const addAuditEvent = useRentalStore((state) => state.addAuditEvent);
  const mounted = useSyncExternalStore(subscribeToHydration, () => true, () => false);
  const booking = bookings.find((item) => item.id === bookingId);
  const listing = useMemo(
    () => publishedListings.find((item) => item.id === booking?.itemId) ?? listings.find((item) => item.id === booking?.itemId),
    [booking?.itemId, publishedListings],
  );
  const category = listing?.category ?? "Other permitted items";
  const checklistLabels = checklistByCategory[category] ?? defaultChecklist;
  const originalPhotos = useMemo(
    () => listing?.photos?.length
      ? listing.photos.map((photo) => ({ slot: photo.slot, source: photo.dataUrl }))
      : [{ slot: "Front view", source: listing?.image ?? booking?.image ?? "" }],
    [booking?.image, listing],
  );
  const photoSlots = useMemo(() => originalPhotos.map((photo) => photo.slot), [originalPhotos]);
  const record = handoverRecords[bookingId];
  const payment = payments.find((item) => item.bookingId === bookingId);
  const isOwner = role === "Owner" && booking?.owner === "Karim Ahmed";
  const isRenter = role === "Renter" && booking?.renterName === renterName;
  const isAllowedParty = isOwner || isRenter;
  const handoverDay = Boolean(booking?.startDate && booking.startDate === localDateKey());
  const paidAndConfirmed = booking?.paymentStatus === "Paid" && booking.status === "Confirmed";
  const isCompleted = booking?.status === "Returned" || booking?.status === "Completed";
  const identityVisible = Boolean(
    isOwner &&
    booking &&
    handoverDay &&
    paidAndConfirmed &&
    booking.renterVerificationStatus === "Verified" &&
    record?.faceCardStatus !== "Does not match",
  );
  const mismatchTask = workTasks.find((task) =>
    task.category === "Handover" && task.reference === bookingId && task.title.includes("mismatch alert"),
  );
  const [photoError, setPhotoError] = useState("");
  const [actionError, setActionError] = useState("");
  const identityAuditRecorded = useRef(false);

  useEffect(() => {
    if (!booking || !isAllowedParty || !handoverDay || !paidAndConfirmed) return;
    initializeHandover(booking.id, checklistLabels, photoSlots);
  }, [booking, checklistLabels, handoverDay, initializeHandover, isAllowedParty, paidAndConfirmed, photoSlots]);

  useEffect(() => {
    if (!identityVisible || !booking) {
      identityAuditRecorded.current = false;
      return;
    }
    if (identityAuditRecorded.current) return;
    addAuditEvent({
      category: "Handover",
      event: "Owner viewed limited renter identity",
      actor: booking.owner,
      reference: booking.id,
      summary: "On the Paid handover day, the authorized Owner viewed the verified profile photo and last four NID digits; no full NID data was recorded.",
    });
    identityAuditRecorded.current = true;
  }, [addAuditEvent, booking, identityVisible]);

  if (!booking && !mounted) {
    return <main className="page-wrap inner-page"><p>হস্তান্তরের তথ্য লোড হচ্ছে…</p></main>;
  }
  if (!booking) {
    return <main className="page-wrap inner-page"><section className="booking-not-found"><h1>Booking not found</h1><Link href="/bookings" className="button button-outline"><ArrowLeft size={15} /> My Bookings</Link></section></main>;
  }
  if (!isAllowedParty) {
    return (
      <main className="page-wrap inner-page narrow-page">
        <section className="booking-not-found"><LockKeyhole size={20} /><h1>Handover access restricted</h1><p>শুধু এই বুকিংয়ের Owner ও Renter হস্তান্তর যাচাই করতে পারবেন। Admin বা Guest-এর জন্য NID তথ্য এখানে দেখানো হয় না।</p><Link href="/bookings" className="button button-outline">My Bookings</Link></section>
      </main>
    );
  }

  const currentRecord = record;
  const isActive = booking.status === "Active rental";
  const isReturnPending = booking.status === "Return pending";
  const hasMismatch = currentRecord?.faceCardStatus === "Does not match";
  const checksComplete = Boolean(currentRecord?.checklistItems.length) && Boolean(currentRecord?.checklistItems.every((item) =>
    item.answer === "Yes" ||
    (item.answer === "No" && Boolean(item.issuePhoto) && Boolean(item.issueNote?.trim())),
  ));
  const capturedPhotoCount = currentRecord?.photoSlots.filter((slot) => Boolean(currentRecord.handoverPhotos[slot])).length ?? 0;
  const photosComplete = Boolean(currentRecord?.photoSlots.length) && capturedPhotoCount === currentRecord.photoSlots.length;
  const testComplete = Boolean(currentRecord?.renterTestConfirmed);
  const unresolvedChecks = currentRecord?.checklistItems.filter((item) =>
    item.answer === null ||
    (item.answer === "No" && (!item.issuePhoto || !item.issueNote?.trim())),
  ).length ?? checklistLabels.length;
  const remaining = unresolvedChecks + (testComplete ? 0 : 1) + (currentRecord ? currentRecord.photoSlots.length - capturedPhotoCount : photoSlots.length);
  const handoverReady = Boolean(currentRecord && !hasMismatch && checksComplete && testComplete && photosComplete);
  const isFrozen = Boolean(currentRecord?.ownerAgreedAt || currentRecord?.renterAgreedAt);
  const hasAgreed = Boolean(isOwner ? currentRecord?.ownerAgreedAt : currentRecord?.renterAgreedAt);
  const lastFour = maskedNid.replace(/\D/g, "").slice(-4);

  function handleUpload(file: File | undefined, onSave: (photo: string) => void) {
    if (!file) return;
    setPhotoError("");
    void readCapture(file)
      .then(onSave)
      .catch((error: unknown) => {
        setPhotoError(error instanceof Error ? error.message : "ছবিটি প্রস্তুত করা যায়নি। আবার চেষ্টা করুন।");
      });
  }

  function registerAgreement() {
    setActionError("");
    if (!agreeToHandover(bookingId)) {
      setActionError("সব যাচাই, পরীক্ষার নিশ্চয়তা এবং প্রয়োজনীয় ছবি সম্পন্ন করে আবার চেষ্টা করুন।");
    }
  }

  return (
    <main className="page-wrap inner-page handover-page">
      <Link className="booking-back-link" href={`/bookings/${bookingId}`}><ArrowLeft size={15} /> Booking details</Link>
      <header className="handover-page-heading">
        <div><span className="eyebrow">E3.3 · E3.6 · Booking {booking.id}</span><h1>নিরাপদে সরঞ্জাম হস্তান্তর</h1><p>দুই পক্ষ একসঙ্গে পরিচয়, অবস্থা ও ছবি যাচাই করে সম্মতি দিন। QR scan প্রয়োজন নেই।</p></div>
        <span className={`booking-status-badge ${booking.status.toLowerCase().replaceAll(" ", "-")}`}>{booking.status}</span>
      </header>

      {!paidAndConfirmed && !isActive && !isReturnPending && !isCompleted ? (
        <section className="handover-gate-card"><LockKeyhole size={20} /><div><h2>Payment নিশ্চিত না হওয়া পর্যন্ত হস্তান্তর বন্ধ</h2><p>এই প্রক্রিয়া শুধু provider-verified Paid booking এবং নির্ধারিত হস্তান্তরের দিনে খোলে।</p><Link href={`/bookings/${bookingId}/payment-status`}>Payment status দেখুন <ArrowRight size={14} /></Link></div></section>
      ) : null}

      {paidAndConfirmed && !handoverDay ? (
        <section className="handover-gate-card"><Clock3 size={20} /><div><h2>নির্ধারিত দিনে হস্তান্তর শুরু হবে</h2><p>Pickup date: <strong>{booking.start}</strong>। নির্ধারিত দিনের আগে renter identity details দেখানো হয় না।</p></div></section>
      ) : null}

      {identityVisible ? (
        <section className="handover-identity-card">
          <div className="handover-identity-heading"><div><span className="eyebrow">A3.1 · Owner only · Handover day</span><h2>রেন্টারের পরিচয় যাচাই</h2></div><span className="restricted-window"><LockKeyhole size={13} /> আজকের pickup-এর জন্য সীমিত প্রদর্শন</span></div>
          <div className="handover-identity-content">
            <Image
              src={booking.renterPhoto ?? "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=160&h=160&q=80"}
              alt={`${booking.renterName ?? renterName} verified profile`}
              width={72}
              height={72}
              unoptimized
            />
            <div className="handover-identity-person"><strong>{booking.renterName ?? renterName}</strong><VerificationBadge status="Verified" compact /><span>Last 4 NID digits: <b>•••• {lastFour}</b></span></div>
            <div className="handover-identity-instruction"><ShieldCheck size={17} /><p>মূল physical NID কার্ড দেখুন। Photocopy বা ফোনে থাকা ছবি গ্রহণ করবেন না। রেন্টারের মুখ ও কার্ডের তথ্য নিজে মিলিয়ে নিন।</p></div>
          </div>
          {currentRecord?.faceCardStatus === "Pending" ? (
            <div className="handover-match-actions"><button className="button button-primary" type="button" onClick={() => setFaceCardStatus(bookingId, "Matches")}><Check size={15} /> Matches</button><button className="button button-danger-outline" type="button" onClick={() => setFaceCardStatus(bookingId, "Does not match")}><AlertTriangle size={15} /> Does not match</button></div>
          ) : currentRecord?.faceCardStatus === "Matches" ? (
            <div className="handover-result-banner matched"><CheckCircle2 size={17} /><span>Face & original card check: <strong>Matches</strong>{currentRecord.faceCardCheckedAt ? ` · ${readableTimestamp(currentRecord.faceCardCheckedAt)}` : ""}</span></div>
          ) : null}
        </section>
      ) : null}

      {isOwner && paidAndConfirmed && handoverDay && booking.renterVerificationStatus !== "Verified" ? (
        <section className="handover-gate-card handover-verification-gate"><AlertTriangle size={20} /><div><h2>রেন্টারের পরিচয় যাচাই অসম্পূর্ণ</h2><p>Admin verification সম্পন্ন না হওয়া পর্যন্ত NID details দেখানো বা handover এগোনো যাবে না।</p><VerificationBadge status={booking.renterVerificationStatus ?? "Pending"} compact /></div></section>
      ) : null}

      {isRenter && paidAndConfirmed && handoverDay && currentRecord?.faceCardStatus !== "Does not match" ? (
        <section className="handover-renter-privacy"><LockKeyhole size={16} /><span>আপনার পরিচয়ের জন্য Owner মূল physical NID দেখবেন। এই স্ক্রিনে NID নম্বর বা NID ছবি দেখানো হয় না।</span></section>
      ) : null}

      {hasMismatch ? (
        <section className="handover-mismatch-card">
          <div className="handover-mismatch-title"><AlertTriangle size={21} /><div><span className="eyebrow">A3.2 · Handover halted</span><h2>পরিচয় মেলেনি — হস্তান্তর বন্ধ</h2></div></div>
          <p>Owner-এর physical face & card check মেলেনি। Checklist, ছবি ও Agree বন্ধ রাখা হয়েছে। Payment-এর কোনো owner settlement শুরু করা হয়নি; provider held-funds নিশ্চিত না করলে এটিকে “Funds on Hold” বলা হবে না।</p>
          {payment ? <PaymentHoldStatus payment={payment} /> : null}
          {mismatchTask ? <Link className="button button-outline" href="/admin/work-list">Admin Work List alert · {mismatchTask.reference} <ArrowRight size={14} /></Link> : null}
        </section>
      ) : null}

      {paidAndConfirmed && handoverDay && currentRecord?.faceCardStatus === "Pending" && !isOwner ? (
        <section className="handover-gate-card"><Clock3 size={20} /><div><h2>Owner-এর face & card check অপেক্ষমাণ</h2><p>Owner মূল NID কার্ড যাচাই করে “Matches” নিশ্চিত করার পর condition checklist খুলবে।</p></div></section>
      ) : null}

      {isActive ? (
        <section className="handover-active-card"><div className="handover-active-icon"><CheckCircle2 size={22} /></div><div><span className="eyebrow">E3.6 · Both parties agreed</span><h2>Active Rental</h2><p>দুই পক্ষের সম্মতিতে custody transfer সম্পন্ন হয়েছে। Rental timer শুরু হয়েছে।</p><ActiveRentalTimer startedAt={currentRecord?.startedAt ?? booking.activeRentalStartedAt ?? new Date().toISOString()} />{currentRecord?.startedAt ? <small>Started {readableTimestamp(currentRecord.startedAt)}</small> : null}</div></section>
      ) : null}

      {isReturnPending ? (
        <section className="handover-gate-card"><LockKeyhole size={19} /><div><h2>Return review চলছে</h2><p>Pickup-এর পরিচয় তথ্য লুকানো হয়েছে। হস্তান্তরের custody record নিচে read-only হিসেবে রাখা হয়েছে।</p></div></section>
      ) : null}

      {isCompleted ? (
        <section className="handover-gate-card"><LockKeyhole size={19} /><div><h2>পরিচয় সংক্রান্ত তথ্য আর দেখানো হচ্ছে না</h2><p>Booking ফেরত/সম্পন্ন হওয়ায় handover-day identity reveal বন্ধ করা হয়েছে। নিচে শুধু read-only custody record থাকবে।</p></div></section>
      ) : null}

      {paidAndConfirmed && handoverDay && currentRecord?.faceCardStatus === "Matches" && !isActive ? (
        <div className="handover-flow-grid">
          <div className="handover-flow-main">
            <section className="handover-panel">
              <div className="handover-panel-heading"><div><span className="eyebrow">E2.1 · E2.3 · E2.5</span><h2>একসঙ্গে item condition পরীক্ষা করুন</h2><p>প্রতিটি পয়েন্টে Yes/No দিন। No হলে issue photo ও সংক্ষিপ্ত note বাধ্যতামূলক।</p></div><span className={`handover-completion-count${remaining === 0 ? " complete" : ""}`}>{remaining === 0 ? "100% complete" : `${remaining} remaining`}</span></div>
              <ol className="handover-checklist">
                {currentRecord.checklistItems.map((item, index) => {
                  const itemComplete = item.answer === "Yes" || (item.answer === "No" && Boolean(item.issuePhoto) && Boolean(item.issueNote?.trim()));
                  return (
                    <li className={`handover-check-item${itemComplete ? " complete" : ""}`} key={item.id}>
                      <div className="handover-check-top"><span className="handover-check-number">{index + 1}</span><strong>{item.label}</strong><div className="handover-answer-actions"><button type="button" className={item.answer === "Yes" ? "selected" : ""} disabled={isFrozen} onClick={() => setChecklistAnswer(bookingId, item.id, "Yes")}>Yes</button><button type="button" className={item.answer === "No" ? "selected no" : ""} disabled={isFrozen} onClick={() => setChecklistAnswer(bookingId, item.id, "No")}>No</button></div></div>
                      {item.answer === "No" ? (
                        <div className="handover-issue-fields">
                          <label className="handover-note-field"><span>Issue note <em>Required</em></span><textarea value={item.issueNote ?? ""} maxLength={240} disabled={isFrozen} placeholder="দেখা সমস্যাটি সংক্ষেপে লিখুন" onChange={(event) => updateIssue(bookingId, item.id, "issueNote", event.target.value)} /></label>
                          <label className="handover-upload-control"><input type="file" accept="image/*" capture="environment" disabled={isFrozen} aria-label={`Issue photo for ${item.label}`} onChange={(event) => { const file = event.currentTarget.files?.[0]; event.currentTarget.value = ""; handleUpload(file, (photo) => updateIssue(bookingId, item.id, "issuePhoto", photo)); }} />{item.issuePhoto ? <span className="handover-photo-preview" style={{ backgroundImage: `url("${item.issuePhoto}")` }} role="img" aria-label={`Issue photo: ${item.label}`} /> : <span><Camera size={16} /> Issue photo required</span>}</label>
                        </div>
                      ) : null}
                    </li>
                  );
                })}
              </ol>
              <div className={`handover-test-confirmation${testComplete ? " complete" : ""}`}><label><input type="checkbox" checked={testComplete} disabled={!isRenter || isFrozen} onChange={(event) => setTestConfirmed(bookingId, event.target.checked)} /><span><strong>Renter turned on and tested the item</strong><small>{isRenter ? "নিজে পরীক্ষা করে নিশ্চিত করুন।" : testComplete ? "Renter-এর test confirmation recorded." : "Renter role থেকে এই নিশ্চয়তা দিতে হবে।"}</small></span></label><CheckCircle2 size={19} /></div>
            </section>

            <section className="handover-panel handover-photos-panel">
              <div className="handover-panel-heading"><div><span className="eyebrow">E3.5 · Condition evidence</span><h2>Listing photo-র সঙ্গে মিলিয়ে নতুন ছবি তুলুন</h2><p>প্রতিটি মূল listing angle-এর পাশে একই angle-এর handover photo তুলুন বা upload করুন।</p></div><span className="handover-photo-progress">{capturedPhotoCount}/{currentRecord.photoSlots.length} photos</span></div>
              <div className="handover-photo-grid">
                {currentRecord.photoSlots.map((slot) => {
                  const original = originalPhotos.find((photo) => photo.slot === slot)?.source ?? originalPhotos[0]?.source ?? booking.image;
                  const captured = currentRecord.handoverPhotos[slot];
                  return (
                    <article className="handover-photo-comparison" key={slot}>
                      <h3>{slot}</h3>
                      <div className="handover-photo-pair"><div><span>Original listing</span><div className="handover-photo-image" style={{ backgroundImage: `url("${original}")` }} role="img" aria-label={`Original listing ${slot}`} /></div><div><span>Handover now</span>{captured ? <div className="handover-photo-image" style={{ backgroundImage: `url("${captured}")` }} role="img" aria-label={`Handover ${slot}`} /> : <div className="handover-photo-empty"><Camera size={19} /><small>Photo required</small></div>}</div></div>
                      <label className="handover-upload-control"><input type="file" accept="image/*" capture="environment" disabled={isFrozen} aria-label={`Take or upload ${slot} handover photo`} onChange={(event) => { const file = event.currentTarget.files?.[0]; event.currentTarget.value = ""; handleUpload(file, (photo) => capturePhoto(bookingId, slot, photo)); }} />{captured ? <span><Camera size={15} /> Retake / replace photo</span> : <span><Upload size={15} /> Take or upload photo</span>}</label>
                    </article>
                  );
                })}
              </div>
              {photoError ? <p className="handover-inline-error" role="alert">{photoError}</p> : null}
            </section>
          </div>

          <aside className="handover-side-column">
            <section className="handover-panel handover-agree-panel">
              <span className="eyebrow">E3.6 · Mutual phone Agree</span><h2>দুই পক্ষের সম্মতি</h2>
              <div className="handover-agree-status"><span className={currentRecord.ownerAgreedAt ? "agreed" : ""}><span>{currentRecord.ownerAgreedAt ? <Check size={13} /> : null}</span>Owner {currentRecord.ownerAgreedAt ? "Agreed" : "Pending"}</span><span className={currentRecord.renterAgreedAt ? "agreed" : ""}><span>{currentRecord.renterAgreedAt ? <Check size={13} /> : null}</span>Renter {currentRecord.renterAgreedAt ? "Agreed" : "Pending"}</span></div>
              <p>{remaining > 0 ? `Agree করার আগে ${remaining}টি প্রয়োজনীয় ধাপ বাকি।` : "সব checklist, test ও photo সম্পন্ন। বর্তমান demo role থেকে Agree দিন।"}</p>
              {isFrozen && !hasAgreed ? <div className="handover-awaiting-other"><Clock3 size={15} />অন্য পক্ষের সম্মতি অপেক্ষমাণ।</div> : null}
              {hasAgreed ? <div className="handover-result-banner matched"><CheckCircle2 size={16} />আপনার Agree record করা হয়েছে।</div> : null}
              {actionError ? <p className="handover-inline-error" role="alert">{actionError}</p> : null}
              <button className="button button-primary handover-agree-button" type="button" disabled={!handoverReady || hasAgreed || (role !== "Owner" && role !== "Renter")} onClick={registerAgreement}><Check size={15} /> {role === "Owner" ? "Owner Agree" : "Renter Agree"}</button>
              <small>দুই পক্ষ Agree করলেই booking Active Rental হবে এবং timer শুরু হবে। কোনো QR scan নেই।</small>
            </section>
            <section className="handover-panel handover-location-card"><div className="booking-section-title"><MapPin size={16} /><h2>Pickup location</h2></div><strong>{booking.pickupAddress ?? booking.location}</strong><span>Owner ও Renter সরাসরি pickup-এ যাচাই করছেন।</span></section>
          </aside>
        </div>
      ) : null}

      <section className="handover-panel handover-custody-log">
        <div className="handover-panel-heading"><div><span className="eyebrow">E5.3 · E5.6 · Append-only</span><h2>Custody Log</h2><p>Identity decision এবং final transfer timeline হিসেবে সংরক্ষিত হয়।</p></div><span className="handover-immutable-badge"><LockKeyhole size={13} /> Immutable Record — No Edit or Delete</span></div>
        {currentRecord?.logs.length ? (
          <ol className="handover-log-timeline">
            {currentRecord.logs.map((entry) => (
              <li key={entry.id} className={entry.type === "Identity mismatch" ? "mismatch" : ""}>
                <span className="handover-log-dot">{entry.type === "Custody transferred" ? <Check size={13} /> : entry.type === "Identity mismatch" ? <AlertTriangle size={13} /> : <BadgeCheck size={13} />}</span>
                <div className="handover-log-entry"><div className="handover-log-title"><strong>{entry.type}</strong><time>{readableTimestamp(entry.at)}</time></div><div className="handover-log-facts"><div><span>Giver</span><strong>{entry.giver}</strong></div><div><span>Taker</span><strong>{entry.taker}</strong></div><div><span>Handover area/place</span><strong>{entry.areaPlace}</strong></div></div><p>{entry.checkSummary}</p></div>
              </li>
            ))}
          </ol>
        ) : <div className="handover-log-empty"><LockKeyhole size={17} /><span>দুই পক্ষ Agree না করা পর্যন্ত custody transfer record তৈরি হবে না।</span></div>}
        <p className="handover-log-lock-note"><LockKeyhole size={13} /> Record-এ কোনো edit বা delete action নেই; প্রতিটি নতুন event timeline-এ append হয়।</p>
      </section>
    </main>
  );
}
