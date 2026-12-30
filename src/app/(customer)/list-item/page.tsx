"use client";

import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { useRentalStore } from "@/lib/store";
import { ListingWizard } from "@/components/listing-wizard";
import { VerificationBadge } from "@/components/verification-badge";

export default function ListItemPage() {
  const verificationStatus = useRentalStore((state) => state.verificationStatus);
  const role = useRentalStore((state) => state.role);

  if (verificationStatus !== "Verified") {
    return (
      <main className="page-wrap inner-page narrow-page">
        <div className="page-heading"><span className="eyebrow">মালিক হিসেবে শুরু করুন</span><h1>আপনার সরঞ্জাম ভাড়ায় দিন</h1><p>বিশ্বাসের মার্কেটপ্লেসে লিস্ট করতে আগে পরিচয় যাচাই সম্পন্ন করুন।</p></div>
        <section className="listing-gate-card">
          <span className="listing-gate-icon"><ShieldCheck size={23} /></span>
          <VerificationBadge status={verificationStatus} />
          <h2>{verificationStatus === "Rejected" ? "আবার যাচাই জমা দিন" : "লিস্ট করার আগে পরিচয় যাচাই"}</h2>
          <p>মালিক ও ভাড়াটে—দুজনের নিরাপত্তার জন্য শুধু Verified মালিক লিস্টিং প্রকাশের অনুরোধ পাঠাতে পারবেন। আপনার NID তথ্য পাবলিক হবে না; অ্যাডমিন ম্যানুয়ালি যাচাই করবেন।</p>
          <Link className="button button-primary" href={role === "Guest" ? "/auth/signup" : "/verification/consent"}>{role === "Guest" ? "ফোন দিয়ে অ্যাকাউন্ট খুলুন" : "পরিচয় যাচাই শুরু করুন"}</Link>
        </section>
      </main>
    );
  }

  return <ListingWizard />;
}
