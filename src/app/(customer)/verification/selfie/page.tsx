"use client";

import { useState } from "react";
import Link from "next/link";
import { Camera, CheckCircle2, RotateCcw, ShieldCheck } from "lucide-react";
import { ProtectedNid } from "@/components/protected-nid";
import { useRentalStore } from "@/lib/store";

export default function SelfiePage() {
  const [preview, setPreview] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const setDocumentCaptured = useRentalStore((state) => state.setDocumentCaptured);
  const submitVerification = useRentalStore((state) => state.submitVerification);
  const addTask = useRentalStore((state) => state.addTask);
  const addSmsMessage = useRentalStore((state) => state.addSmsMessage);
  const setSmsInboxOpen = useRentalStore((state) => state.setSmsInboxOpen);
  const updateSmsStatus = useRentalStore((state) => state.updateSmsStatus);

  function capture(file?: File) {
    if (!file || !file.type.startsWith("image/")) return;
    setPreview(URL.createObjectURL(file));
  }

  function submit() {
    setDocumentCaptured("selfie");
    submitVerification();
    addTask({
      id: `IDENTITY-${Date.now()}`,
      title: "Manual identity and selfie review",
      reference: "ID-NEW-001",
      category: "Identity verification",
      relatedUser: "Rafi Ahmed",
      relatedItem: "NID front, NID back + live selfie",
      createdAt: "2026-12-30 14:25",
      status: "Pending",
      priority: "High",
      actionHref: "/admin/identity-verification",
    });
    const id = `sms-selfie-${Date.now()}`;
    addSmsMessage({ id, event: "identity-update", recipient: "+880 1712 345 428", title: "পরিচয় যাচাই জমা হয়েছে", message: "আপনার NID ও লাইভ সেলফি জমা হয়েছে। এটি এখন ম্যানুয়াল অ্যাডমিন পর্যালোচনায় আছে।", status: "Sending", createdAt: "এইমাত্র" });
    setSmsInboxOpen(true);
    window.setTimeout(() => updateSmsStatus(id, "Sent"), 900);
    setSubmitted(true);
  }

  return (
    <ProtectedNid title="A2.5 · Live selfie">
      <div className="page-heading"><span className="eyebrow">লাইভ সেলফি</span><h1>আপনার মুখটি<br />ফ্রেমের ভেতরে রাখুন</h1><p>সেলফিটি জমা দিলে অনুমোদিত অ্যাডমিন আপনার NID-এর সঙ্গে পরিচয় মিলিয়ে ম্যানুয়ালি যাচাই করবে।</p></div>
      {submitted ? (
        <section className="selfie-success"><span><CheckCircle2 size={28} /></span><h2>যাচাই রিকোয়েস্ট জমা হয়েছে</h2><p>উল্লেখিত রেফারেন্সটি W5.1 Admin Work List-এ তৈরি হয়েছে। অনুমোদিত অ্যাডমিন পর্যালোচনা করবেন।</p><div className="submission-status"><ShieldCheck size={16} /> Awaiting manual administrator review</div><Link className="auth-primary" href="/profile">Profile এ ফিরুন</Link></section>
      ) : (
        <div className="selfie-layout">
          <div className="selfie-camera">
            {preview ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={preview} alt="Captured live selfie preview" />
            ) : <div className="selfie-placeholder"><span>CAMERA PREVIEW</span></div>}
            <div className="face-guide" aria-hidden="true"><span /></div>
            <div className="selfie-camera-label"><Camera size={15} /> লাইভ ক্যামেরা ফ্রেম</div>
          </div>
          <aside className="selfie-side">
            <h2>একটি পরিষ্কার সেলফি দিন</h2>
            <ul><li>স্বাভাবিক আলোতে মুখ দেখুন</li><li>চশমা বা মুখ ঢেকে রাখা আইটেম সরান</li><li>ফ্রেমের ডিম্বাকৃতির ভেতরে মুখ রাখুন</li></ul>
            {preview ? <div className="selfie-preview-actions"><button className="capture-action" type="button" onClick={() => setPreview(null)}><RotateCcw size={15} /> Retake</button><button className="auth-primary" type="button" onClick={submit}>Submit for review <ShieldCheck size={16} /></button></div> : <label className="capture-action selfie-capture"><Camera size={16} /> Capture selfie<input type="file" accept="image/*" capture="user" onChange={(event) => capture(event.target.files?.[0])} /></label>}
          </aside>
        </div>
      )}
    </ProtectedNid>
  );
}
