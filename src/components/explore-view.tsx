"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, MapPin } from "lucide-react";
import { ListingCard } from "@/components/listing-card";
import type { Listing } from "@/lib/data";
import { useRentalStore } from "@/lib/store";

const categories = ["All", "Cameras", "Laptops", "Smartphones", "Audio equipment", "Projectors", "Tools", "Home appliances", "Sports equipment"];

export function ExploreView({ listings }: { listings: Listing[] }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const publishedListings = useRentalStore((state) => state.publishedListings);
  const allListings = useMemo(() => [...publishedListings, ...listings], [listings, publishedListings]);
  const filtered = useMemo(() => allListings.filter((listing) => {
    const matchesSearch = `${listing.name} ${listing.location} ${listing.owner}`.toLowerCase().includes(search.toLowerCase());
    return matchesSearch && (category === "All" || listing.category === category);
  }), [allListings, category, search]);

  return (
    <main className="page-wrap inner-page explore-page">
      <div className="page-heading"><span className="eyebrow">ঢাকা ও আশেপাশে · পিকআপ-অনলি</span><h1>আপনার দরকারি জিনিসটি<br className="desktop-break" /> খুঁজে নিন</h1><p>যাচাইকৃত স্থানীয় মালিকদের কাছ থেকে নিরাপদে ভাড়া নিন।</p></div>
      <div className="explore-search"><Search size={19} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="ক্যামেরা, ল্যাপটপ বা এলাকা দিয়ে খুঁজুন" aria-label="Search equipment" /><span className="search-divider" /><MapPin size={17} /><span className="search-location">ঢাকা</span><button type="button" aria-label="Filters"><SlidersHorizontal size={17} /></button></div>
      <div className="filter-row">{categories.map((item) => <button key={item} type="button" onClick={() => setCategory(item)} className={category === item ? "filter-pill selected" : "filter-pill"}>{item === "All" ? "সব" : item}</button>)}</div>
      <div className="results-heading"><div><strong>{filtered.length}টি সরঞ্জাম</strong><span> · আপনার এলাকার কাছে</span></div><span className="sort-label">সাজানো: জনপ্রিয়</span></div>
      {filtered.length ? <div className="listing-grid explore-grid">{filtered.map((listing) => <ListingCard listing={listing} key={listing.id} />)}</div> : <div className="empty-state"><Search size={22} /><strong>কোনো সরঞ্জাম মেলেনি</strong><span>অন্য নাম বা ক্যাটাগরি দিয়ে খুঁজে দেখুন।</span></div>}
    </main>
  );
}
