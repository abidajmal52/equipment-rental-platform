"use client";

import Link from "next/link";
import { ArrowRight, Clock3, FileCheck2, ShieldCheck } from "lucide-react";
import { ProtectedNid } from "@/components/protected-nid";
import { NidMockCard } from "@/components/nid-mock-card";
import { useRentalStore } from "@/lib/store";

export default function NidReviewPage() {
  const name = useRentalStore((state) => state.verificationName);
  const maskedNid = useRentalStore((state) => state.maskedNid);
  const dob = useRentalStore((state) => state.nidDob);
  const consent = useRentalStore((state) => state.consentAccepted);

  return (
    <ProtectedNid title="A2.3 · NID review">
      <div className="page-heading"><span className="eyebrow">কার্ডের তথ্য</span><h1>দস্তাবেজের তথ্য পর্যালোচনা করুন</h1><p>Mock document থেকে নেওয়া তথ্য। লাইভ OCR বা Election Commission API সংযুক্ত নয়।</p></div>
      <div className="nid-review-layout">
        <section className="nid-review-previews"><NidMockCard side="front" /><NidMockCard side="back" /></section>
        <section className="nid-review-details">
          <div className="review-status"><Clock3 size={16} /><div><strong>Extracted info status</strong><span>Entered by demo user · awaiting admin verification</span></div></div>
          <dl>
            <div><dt>Full Name</dt><dd>{name}</dd></div>
            <div><dt>Masked NID Number</dt><dd>{maskedNid}</dd></div>
            <div><dt>Date of Birth</dt><dd>{dob}</dd></div>
            <div><dt>Consent status</dt><dd>{consent ? "Accepted · সক্রিয়" : "Not recorded"}</dd></div>
          </dl>
          <div className="manual-review-callout"><ShieldCheck size={18} /><p><strong>Awaiting manual administrator review</strong><br />এই তথ্য স্বয়ংক্রিয়ভাবে অনুমোদিত হয়নি। একজন অনুমোদিত অ্যাডমিন পরে পর্যালোচনা করবেন।</p></div>
          <Link className="auth-primary" href="/verification/selfie">Live Selfie এ যান <ArrowRight size={17} /></Link>
        </section>
      </div>
      <div className="secure-loading-note"><FileCheck2 size={15} /> পূর্ণ NID নম্বর ও ছবি public pages থেকে সুরক্ষিত।</div>
    </ProtectedNid>
  );
}
