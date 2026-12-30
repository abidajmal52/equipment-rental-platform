"use client";

import Link from "next/link";
import { BadgeCheck, ChevronRight, CircleHelp, LockKeyhole, Settings2, ShieldCheck } from "lucide-react";
import { useRentalStore } from "@/lib/store";
import { VerificationBadge } from "@/components/verification-badge";

const links = [
  { title: "পরিচয় যাচাই", english: "Identity verification", href: "/verification", icon: ShieldCheck, note: "যাচাই সম্পন্ন" },
  { title: "অ্যাকাউন্ট সেটিংস", english: "Account settings", href: "/settings", icon: Settings2 },
  { title: "নোটিফিকেশন", english: "Notifications", href: "/notifications", icon: BadgeCheck },
  { title: "সহায়তা কেন্দ্র", english: "Help & support", href: "/help", icon: CircleHelp },
];

export default function ProfilePage() {
  const role = useRentalStore((state) => state.role);
  const verificationStatus = useRentalStore((state) => state.verificationStatus);
  const person = role === "Owner" ? "Karim" : "Rafi";
  return (
    <main className="page-wrap inner-page">
      <div className="page-heading"><span className="eyebrow">আপনার জায়গা</span><h1>প্রোফাইল</h1><p>আপনার পরিচয় ও ভাড়ার অভিজ্ঞতা এক জায়গায়।</p></div>
      <section className="profile-card">
        <div className="avatar avatar-large">{person[0]}</div>
        <div className="profile-copy"><h2>{person} Ahmed <BadgeCheck size={18} /></h2><p>ঢাকা, বাংলাদেশ · সদস্য হয়েছেন ২০২৪ সালে</p><VerificationBadge status={verificationStatus} /></div>
        <div className="privacy-note"><LockKeyhole size={17} /><span>আপনার ব্যক্তিগত তথ্য সুরক্ষিত</span></div>
      </section>
      <div className="settings-list">
        {links.map(({ title, english, href, icon: Icon, note }) => (
          <Link href={href} className="settings-row" key={href}>
            <span className="settings-icon"><Icon size={18} /></span><span className="settings-label"><strong>{title}</strong><small>{english}</small></span>
            {note && <span className="settings-note">{note}</span>}<ChevronRight size={17} className="muted-icon" />
          </Link>
        ))}
      </div>
      <p className="profile-footnote">এখানে আপনার ফোন নম্বর বা জাতীয় পরিচয়পত্রের পূর্ণ তথ্য প্রকাশ করা হয় না।</p>
    </main>
  );
}
