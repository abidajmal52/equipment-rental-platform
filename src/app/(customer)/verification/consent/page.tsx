"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, EyeOff, LockKeyhole, UserCheck } from "lucide-react";
import { useRentalStore } from "@/lib/store";

export default function ConsentPage() {
  const [accepted, setAccepted] = useState(false);
  const setConsentAccepted = useRentalStore((state) => state.setConsentAccepted);

  return (
    <main className="page-wrap inner-page narrow-page">
      <Link className="back-link" href="/verification"><ArrowLeft size={16} /> পরিচয় যাচাইয়ে ফিরুন</Link>
      <div className="consent-layout">
        <div>
          <span className="eyebrow">পরিচয় যাচাই · সম্মতি</span>
          <h1>দস্তাবেজ জমা দেওয়ার আগে<br />আপনার সম্মতি দিন</h1>
          <p className="consent-intro">নিরাপদ ভাড়া নিশ্চিত করতে জাতীয় পরিচয়পত্র ও লাইভ সেলফি প্রয়োজন। নিচের অংশগুলো পড়ুন, তারপর সম্মতি দিন।</p>
        </div>
        <section className="consent-card">
          <h2>কেন NID প্রয়োজন</h2>
          <p>ভাড়াটে ও মালিক—দুজনের পরিচয় যাচাই করে প্রতারণা কমাতে এবং হস্তান্তরে নিরাপত্তা নিশ্চিত করতে।</p>
          <div className="consent-info-grid">
            <article><LockKeyhole size={18} /><strong>কোন তথ্য সংগ্রহ করি</strong><span>NID-এর সম্মুখ/পিছনের ছবি, আপনার দেওয়া নাম ও জন্মতারিখ এবং লাইভ সেলফি।</span></article>
            <article><EyeOff size={18} /><strong>কীভাবে সুরক্ষিত থাকে</strong><span>পাবলিক প্রোফাইল বা লিস্টিংয়ে কপি/পূর্ণ নম্বর প্রকাশ করা হয় না।</span></article>
            <article><UserCheck size={18} /><strong>কাকে দেখানো হয়</strong><span>শুধুমাত্র অনুমোদিত অ্যাডমিন ম্যানুয়াল যাচাইয়ের জন্য সীমিত অ্যাক্সেস পায়।</span></article>
          </div>
          <label className="consent-checkbox"><input type="checkbox" checked={accepted} onChange={(event) => setAccepted(event.target.checked)} /><span><strong>আমি সম্মতি যাচাই করছি</strong><small>আমি বুঝে নিয়েছি কেন NID ও সেলফি প্রয়োজন এবং ম্যানুয়াল পর্যালোচনায় তথ্য ব্যবহারের অনুমতি দিয়েছি।</small></span></label>
          <div className="consent-actions"><Link className="consent-policy" href="/help">Privacy Policy পড়ুন</Link><Link className={accepted ? "auth-primary consent-continue" : "auth-primary consent-continue disabled"} href={accepted ? "/verification/nid-upload" : "#"} onClick={(event) => { if (!accepted) event.preventDefault(); else setConsentAccepted(true); }}>Continue <ArrowRight size={17} /></Link></div>
        </section>
      </div>
    </main>
  );
}
