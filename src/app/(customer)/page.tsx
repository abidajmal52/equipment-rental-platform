"use client";

import Link from "next/link";
import { ArrowRight, Camera, Laptop, Mic, Projector, ShieldCheck, Sparkles, Wrench } from "lucide-react";
import { ListingCard } from "@/components/listing-card";
import { listings } from "@/lib/data";
import { useRentalStore } from "@/lib/store";

const categories = [
  { name: "ক্যামেরা", label: "Cameras", icon: Camera },
  { name: "ল্যাপটপ", label: "Laptops", icon: Laptop },
  { name: "অডিও", label: "Audio equipment", icon: Mic },
  { name: "প্রজেক্টর", label: "Projectors", icon: Projector },
  { name: "টুলস", label: "Tools", icon: Wrench },
];

export default function HomePage() {
  const publishedListings = useRentalStore((state) => state.publishedListings);
  const discoveryListings = [...publishedListings, ...listings];
  return (
    <main className="page-wrap home-page">
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow light-eyebrow">
            <Sparkles size={14} /> ঢাকায় সরঞ্জাম ভাড়ার নতুন ঠিকানা
          </div>
          <h1>প্রয়োজনের জিনিস,<br />পাশের মানুষের কাছেই।</h1>
          <p>কিনুন নয়—যাচাইকৃত স্থানীয় মালিকের কাছ থেকে ঠিক যত দিনের দরকার, তত দিনের জন্য ভাড়া নিন।</p>
          <Link href="/explore" className="button button-light">
            সরঞ্জাম খুঁজুন <ArrowRight size={17} />
          </Link>
          <div className="hero-trust"><ShieldCheck size={16} /> যাচাইকৃত মালিক · স্বচ্ছ মূল্য · পিকআপে বুঝে নিন</div>
        </div>
        <div className="hero-photo" role="img" aria-label="ঢাকায় একজন ফটোগ্রাফার ক্যামেরা ব্যবহার করছেন">
          <div className="photo-caption"><span className="caption-dot" /> মানুষের কাছ থেকে, মানুষের জন্য</div>
        </div>
        <div className="hero-index">01 <span>/ 03</span></div>
      </section>

      <section className="category-section">
        <div className="section-heading">
          <div><span className="eyebrow">আপনার কাজের ধরন</span><h2>কী খুঁজছেন আজ?</h2></div>
          <Link className="text-link" href="/explore">সব ক্যাটাগরি <ArrowRight size={16} /></Link>
        </div>
        <div className="category-list">
          {categories.map(({ name, label, icon: Icon }) => (
            <Link className="category-tile" href={`/explore?category=${encodeURIComponent(label)}`} key={label}>
              <span className="category-icon" aria-hidden="true"><Icon size={18} strokeWidth={1.7} /></span>
              <span><strong>{name}</strong><small>{label}</small></span>
              <ArrowRight className="category-arrow" size={15} />
            </Link>
          ))}
        </div>
      </section>

      <section className="listings-section">
        <div className="section-heading">
          <div><span className="eyebrow">ঢাকা · এই সপ্তাহে জনপ্রিয়</span><h2>ভালো জিনিস, ভালো মানুষের কাছে</h2></div>
          <Link className="text-link" href="/explore">আরও দেখুন <ArrowRight size={16} /></Link>
        </div>
        <div className="listing-grid">
          {discoveryListings.slice(0, 3).map((listing) => <ListingCard key={listing.id} listing={listing} />)}
        </div>
      </section>

      <section className="trust-strip">
        <div className="trust-icon"><ShieldCheck size={21} /></div>
        <div><strong>ভরসার ভিত্তিতে ভাড়া</strong><p>পরিচয় যাচাই, পরিষ্কার শর্ত আর হাতে-হাতে বুঝে নেওয়া—প্রতিটি ধাপে স্বচ্ছতা।</p></div>
        <Link className="text-link" href="/help">কীভাবে কাজ করে <ArrowRight size={16} /></Link>
      </section>
      <section className="home-safety-grid">
        <article><span className="safety-number">01</span><ShieldCheck size={19} /><strong>পরিচয় যাচাইকৃত মালিক</strong><p>ভাড়ার আগে প্রোফাইলের Verified badge দেখে নিন।</p></article>
        <article><span className="safety-number">02</span><Sparkles size={19} /><strong>পরিষ্কার ভাড়া ও জামানত</strong><p>দৈনিক ভাড়া এবং জামানত আলাদা করে দেখানো হয়।</p></article>
        <article><span className="safety-number">03</span><ShieldCheck size={19} /><strong>পেমেন্টে স্বচ্ছতা</strong><p>পেমেন্ট যাচাই ও রিফান্ডে ম্যানুয়াল পর্যালোচনা—অযাচাইকৃত held-funds দাবি নয়।</p></article>
      </section>
    </main>
  );
}
