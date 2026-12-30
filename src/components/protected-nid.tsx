"use client";

import Link from "next/link";
import { LockKeyhole, ShieldAlert } from "lucide-react";
import { useRentalStore } from "@/lib/store";

export function ProtectedNid({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const role = useRentalStore((state) => state.role);
  if (role === "Guest") {
    return (
      <main className="page-wrap inner-page narrow-page">
        <section className="access-denied">
          <span className="access-denied-icon"><ShieldAlert size={25} /></span>
          <span className="eyebrow">Restricted Access</span>
          <h1>Access Denied</h1>
          <p>এই জাতীয় পরিচয়পত্রের পৃষ্ঠাটি কেবল অনুমোদিত অ্যাডমিনের জন্য সুরক্ষিত।</p>
          <p className="access-denied-en">Restricted Access — Authorized Admin Only</p>
          <Link className="button button-primary" href="/auth/login">সুরক্ষিত অ্যাকাউন্টে লগইন করুন</Link>
        </section>
      </main>
    );
  }

  return (
    <main className="page-wrap inner-page narrow-page">
      <div className="protected-heading"><span><LockKeyhole size={15} /> Restricted Access — Authorized Admin Only</span><small>{title}</small></div>
      {children}
    </main>
  );
}
