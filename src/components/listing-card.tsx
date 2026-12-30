"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Heart, MapPin, Star } from "lucide-react";
import type { Listing } from "@/lib/data";
import { formatTaka } from "@/lib/format";
import { useRentalStore } from "@/lib/store";
import { VerificationBadge } from "@/components/verification-badge";

export function ListingCard({ listing }: { listing: Listing }) {
  const [saved, setSaved] = useState(false);
  const addBooking = useRentalStore((state) => state.addBooking);
  const router = useRouter();
  const verificationStatus = useRentalStore((state) => state.verificationStatus);

  function requestBooking() {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() + 1);
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 1);
    const formatDate = (date: Date) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long" }).format(date);

    addBooking({
      id: `BK-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      listing: listing.name,
      owner: listing.owner,
      location: listing.location,
      start: formatDate(startDate),
      end: formatDate(endDate),
      price: listing.price,
      status: "Awaiting confirmation",
      paymentStatus: "Pending",
      image: listing.image,
    });
    router.push("/bookings");
  }

  return (
    <article className="listing-card">
      <div className="listing-image" style={{ backgroundImage: `url("${listing.image}")` }} role="img" aria-label={listing.name}>
        <span className="listing-category">{listing.category}</span>
        <button className={saved ? "save-button saved" : "save-button"} type="button" onClick={() => setSaved(!saved)} aria-label={saved ? "Remove from saved items" : "Save item"}><Heart size={17} fill={saved ? "currentColor" : "none"} /></button>
      </div>
      <div className="listing-details">
        <div className="listing-name-row"><h3>{listing.name}</h3><span className="rating"><Star size={13} fill="currentColor" /> {listing.rating}</span></div>
        <p className="listing-location"><MapPin size={13} /> {listing.location}</p>
        <div className="owner-line"><span className="owner-avatar">{listing.owner.charAt(0)}</span><span>{listing.owner.split(" ")[0]}</span><VerificationBadge status={listing.badge === "Owner verified" || verificationStatus === "Verified" || listing.owner === "Karim Ahmed" ? "Verified" : "Pending"} compact /><span className="reviews">({listing.reviews})</span></div>
        <div className="listing-price-row"><div><strong>{formatTaka(listing.price)}</strong><span> / দিন</span><small className="card-deposit-note">জামানত: {formatTaka(listing.deposit ?? 0)}</small></div><button className="rent-link" type="button" onClick={requestBooking}>অনুরোধ পাঠান <span>→</span></button></div>
      </div>
    </article>
  );
}
