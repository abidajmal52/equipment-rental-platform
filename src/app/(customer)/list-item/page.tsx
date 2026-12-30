import Link from "next/link";
import { ArrowRight, Camera, CircleCheck, ShieldCheck } from "lucide-react";

export default function ListItemPage() {
  return (
    <main className="page-wrap inner-page">
      <div className="page-heading"><span className="eyebrow">মালিক হিসেবে শুরু করুন</span><h1>আপনার সরঞ্জাম<br className="mobile-break" /> ভাড়ায় দিন</h1><p>অব্যবহৃত সরঞ্জাম অন্যের কাজে লাগুক—আপনি আয় করুন নিজের শর্তে।</p></div>
      <div className="list-item-layout">
        <section className="listing-start-card">
          <div className="listing-start-icon"><Camera size={26} /></div>
          <h2>নিরাপদে লিস্টিং তৈরি করুন</h2>
          <p>আমরা আপনাকে ধাপে ধাপে সাহায্য করব। প্রকাশের আগে প্রতিটি লিস্টিং আমাদের টিম পর্যালোচনা করে।</p>
          <ul><li><CircleCheck size={16} /> আসল ছবি ও পণ্যের অবস্থা জানান</li><li><CircleCheck size={16} /> দৈনিক মূল্য ও পিকআপ এলাকা নির্ধারণ করুন</li><li><CircleCheck size={16} /> প্রতিটি ভাড়া সর্বোচ্চ ৭ দিন</li></ul>
          <button className="button button-primary" type="button">লিস্টিং শুরু করুন <ArrowRight size={17} /></button>
          <small className="demo-note">ডেমো অভিজ্ঞতায় এই ফর্মটি পরবর্তী ধাপে যুক্ত হবে।</small>
        </section>
        <aside className="safety-note"><ShieldCheck size={20} /><strong>আপনার জিনিস, আপনার নিয়ম</strong><p>হস্তান্তরের আগে ভাড়াটের সঙ্গে ফোনে মিলিয়ে নিন। পণ্য ফেরত না আসা পর্যন্ত প্রতিটি ধাপের রেকর্ড রাখুন।</p><Link href="/help" className="text-link">নিরাপত্তা নির্দেশিকা <ArrowRight size={14} /></Link></aside>
      </div>
    </main>
  );
}
