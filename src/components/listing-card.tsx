"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Heart, MapPin, Star } from "lucide-react";
import type { Listing } from "@/lib/data";
import { formatTaka } from "@/lib/format";
import { VerificationBadge } from "@/components/verification-badge";

export function ListingCard({ listing }: { listing: Listing }) {
  const [saved, setSaved] = useState(false);
  const router = useRouter();
  const verificationStatus = listing.badge === "Owner verified" || listing.owner === "Karim Ahmed" ? "Verified" : "Pending";

  return (
    <article className="listing-card">
      <div className="listing-image" style={{ backgroundImage: `url("${listing.image}")` }} role="img" aria-label={listing.name}>
        <span className="listing-category">{listing.category}</span>
        <button className={saved ? "save-button saved" : "save-button"} type="button" onClick={() => setSaved(!saved)} aria-label={saved ? "Remove from saved items" : "Save item"}><Heart size={17} fill={saved ? "currentColor" : "none"} /></button>
      </div>
      <div className="listing-details">
        <div className="listing-name-row"><h3>{listing.name}</h3><span className="rating"><Star size={13} fill="currentColor" /> {listing.rating}</span></div>
        <p className="listing-location"><MapPin size={13} /> {listing.location}</p>
        <div className="owner-line"><span className="owner-avatar">{listing.owner.charAt(0)}</span><span>{listing.owner.split(" ")[0]}</span><VerificationBadge status={verificationStatus} compact /><span className="reviews">({listing.reviews})</span></div>
        <div className="listing-price-row"><div><strong>{formatTaka(listing.price)}</strong><span> / দিন</span><small className="card-deposit-note">জামানত: {formatTaka(listing.deposit ?? 0)}</small></div><button className="rent-link" type="button" onClick={() => router.push(`/items/${listing.id}`)}>বিস্তারিত দেখুন <span>→</span></button></div>
      </div>
    </article>
  );
}
