"use client";

import Link from "next/link";
import { ArrowLeft, Bell, ChevronRight, LockKeyhole, ShieldCheck } from "lucide-react";

export default function SettingsPage() {
  return <main className="page-wrap inner-page narrow-page"><Link href="/profile" className="back-link"><ArrowLeft size={16} /> প্রোফাইলে ফিরুন</Link><div className="page-heading"><span className="eyebrow">আপনার অ্যাকাউন্ট</span><h1>অ্যাকাউন্ট সেটিংস</h1><p>যোগাযোগ ও গোপনীয়তা নিয়ন্ত্রণ করুন।</p></div><section className="settings-list"><div className="settings-row"><span className="settings-icon"><LockKeyhole size={18} /></span><span className="settings-label"><strong>মোবাইল নম্বর</strong><small>+880 17•• ••• ৪২৮</small></span><span className="settings-note">যাচাইকৃত</span><ChevronRight size={17} /></div><div className="settings-row"><span className="settings-icon"><Bell size={18} /></span><span className="settings-label"><strong>নোটিফিকেশন</strong><small>বুকিংয়ের আপডেট চালু</small></span><span className="toggle-on" aria-label="চালু" /><ChevronRight size={17} /></div><div className="settings-row"><span className="settings-icon"><ShieldCheck size={18} /></span><span className="settings-label"><strong>গোপনীয়তা ও নিরাপত্তা</strong><small>আপনার তথ্য কীভাবে ব্যবহৃত হয়</small></span><ChevronRight size={17} /></div></section><p className="profile-footnote">নিরাপত্তার জন্য পরিবর্তনের আগে আপনার বাংলাদেশি মোবাইল নম্বরে OTP পাঠানো হবে।</p></main>;
}
