import Link from "next/link";
import { ArrowLeft, BadgeCheck, LockKeyhole, ShieldCheck } from "lucide-react";
import { SmsFeedback } from "@/components/sms-feedback";

export default function VerificationPage() {
  return (
    <main className="page-wrap inner-page narrow-page">
      <Link href="/profile" className="back-link"><ArrowLeft size={16} /> প্রোফাইলে ফিরুন</Link>
      <div className="page-heading"><span className="eyebrow">বিশ্বাস তৈরি হয় যাচাইয়ে</span><h1>পরিচয় যাচাই</h1><p>আপনার পরিচয় শুধু নিরাপদ ভাড়ার জন্য—কখনো পাবলিক প্রোফাইলে দেখানো হয় না।</p></div>
      <section className="verification-panel">
        <div className="status-line"><span className="status-dot success-dot" /><span><strong>যাচাই সম্পন্ন</strong><small>Verified · ১২ জানুয়ারি ২০২৬</small></span><BadgeCheck className="verified-mark" size={21} /></div>
        <div className="masked-id"><LockKeyhole size={18} /><span><small>জাতীয় পরিচয়পত্র</small><strong>•••• •••• ৪২৮১</strong></span><span className="status-tag">সুরক্ষিত</span></div>
        <div className="verification-info"><ShieldCheck size={18} /><p>আপনার তথ্য আমাদের অনুমোদিত টিম ম্যানুয়ালি পর্যালোচনা করেছে। পূর্ণ NID নম্বর ও ছবি অন্য ব্যবহারকারীর কাছে কখনোই প্রকাশিত হবে না।</p></div>
      </section>
      <SmsFeedback event="identity-update" />
      <div className="callout-warning"><strong>গুরুত্বপূর্ণ</strong><p>পরিচয় যাচাইয়ের জন্য NID-এর ব্যবহার সম্পর্কে আপনার সম্মতি প্রয়োজন। তথ্য জমা দেওয়ার আগে সম্মতির শর্তগুলো মনোযোগ দিয়ে পড়ুন।</p></div>
    </main>
  );
}
