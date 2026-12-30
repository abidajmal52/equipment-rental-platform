"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search, Users, X } from "lucide-react";
import { VerificationBadge } from "@/components/verification-badge";
import { listings } from "@/lib/data";
import { useRentalStore } from "@/lib/store";

type ManagedUser = {
  name: string;
  role: "Owner" | "Renter";
  status: "Pending" | "Verified" | "Rejected";
  phone: string;
  bookingCount: number;
  listingCount: number;
};

const verificationFilters = ["All", "Pending", "Verified", "Rejected"] as const;
type VerificationFilter = (typeof verificationFilters)[number];

export function AdminUsersView() {
  const bookings = useRentalStore((state) => state.bookings);
  const publishedListings = useRentalStore((state) => state.publishedListings);
  const verificationName = useRentalStore((state) => state.verificationName);
  const verificationStatus = useRentalStore((state) => state.verificationStatus);
  const phone = useRentalStore((state) => state.phone);
  const [filter, setFilter] = useState<VerificationFilter>("All");
  const [query, setQuery] = useState("");
  const [selectedName, setSelectedName] = useState<string | null>(null);
  const users = useMemo(() => {
    const names = new Set<string>([verificationName]);
    bookings.forEach((booking) => {
      names.add(booking.owner);
      if (booking.renterName) names.add(booking.renterName);
    });
    [...listings, ...publishedListings].forEach((listing) => names.add(listing.owner));
    return [...names].map((name): ManagedUser => {
      const ownedListings = [...listings, ...publishedListings].filter((listing) => listing.owner === name);
      const userBookings = bookings.filter((booking) => booking.owner === name || booking.renterName === name);
      const isRenter = name === verificationName || bookings.some((booking) => booking.renterName === name);
      const bookingStatus = bookings.find((booking) => booking.renterName === name)?.renterVerificationStatus;
      const status = name === verificationName
        ? verificationStatus
        : isRenter
          ? bookingStatus ?? "Pending"
          : ownedListings.length
            ? "Verified"
            : "Pending";
      const phoneLabel = name === verificationName && phone.length > 4
        ? `${phone.slice(0, 4)} •••• ${phone.slice(-4)}`
        : "Not available";
      return {
        name,
        role: isRenter ? "Renter" : "Owner",
        status,
        phone: phoneLabel,
        bookingCount: userBookings.length,
        listingCount: ownedListings.length,
      };
    }).sort((a, b) => a.name.localeCompare(b.name));
  }, [bookings, phone, publishedListings, verificationName, verificationStatus]);
  const items = users.filter((user) => {
    const matchesQuery = `${user.name} ${user.role} ${user.status}`.toLowerCase().includes(query.trim().toLowerCase());
    return matchesQuery && (filter === "All" || user.status === filter);
  });
  const selected = users.find((user) => user.name === selectedName);

  return (
    <>
      <div className="admin-page-title"><div><span className="eyebrow">Marketplace membership</span><h1>User Management</h1><p>Review user roles, verification badges and related marketplace activity without exposing identity documents.</p></div><span className="admin-handover-count">{users.length} users</span></div>
      <section className="admin-panel admin-live-list-panel">
        <div className="admin-list-toolbar"><label className="admin-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search user, role or status..." aria-label="Search users" /></label><span className="admin-live-count">{items.length} results</span></div>
        <div className="worklist-tabs admin-live-tabs">{verificationFilters.map((item) => <button type="button" key={item} className={`worklist-tab${filter === item ? " active" : ""}`} onClick={() => setFilter(item)}>{item}{item !== "All" ? ` · ${users.filter((user) => user.status === item).length}` : ""}</button>)}</div>
        {items.length ? <div className="table-scroll"><table className="admin-table large-table"><thead><tr><th>User</th><th>Phone</th><th>Role</th><th>Bookings</th><th>Listings</th><th>Verification</th><th /></tr></thead><tbody>{items.map((user) => <tr key={user.name}><td className="table-id">{user.name}</td><td>{user.phone}</td><td>{user.role}</td><td>{user.bookingCount}</td><td>{user.listingCount}</td><td><VerificationBadge status={user.status} compact /></td><td><button className="row-action" type="button" aria-label={`Open ${user.name}`} onClick={() => setSelectedName(user.name)}><ArrowRight size={15} /></button></td></tr>)}</tbody></table></div> : <div className="admin-handover-empty"><Users size={18} /><span>No users match this search and verification status.</span></div>}
      </section>
      {selected ? <><button className="drawer-backdrop" type="button" aria-label="Close user details" onClick={() => setSelectedName(null)} /><aside className="admin-return-drawer admin-booking-drawer" aria-label={`User details for ${selected.name}`}><div className="task-detail-head"><div><span className="sms-kicker">USER PROFILE · OPERATIONS</span><h2>{selected.name}</h2></div><button type="button" aria-label="Close user details" onClick={() => setSelectedName(null)}><X size={18} /></button></div><div className="admin-return-drawer-body"><div className="admin-user-profile"><span className="owner-avatar">{selected.name.charAt(0)}</span><div><strong>{selected.name}</strong><span>{selected.role} · <VerificationBadge status={selected.status} compact /></span></div></div><dl className="admin-booking-facts"><div><dt>Phone</dt><dd>{selected.phone}</dd></div><div><dt>Booking activity</dt><dd>{selected.bookingCount} booking(s)</dd></div><div><dt>Owned listings</dt><dd>{selected.listingCount}</dd></div><div><dt>NID / identity documents</dt><dd>Restricted — not shown in user management</dd></div></dl>{selected.name === verificationName ? <Link className="button button-outline" href="/admin/identity-verification">Open manual identity review <ArrowRight size={14} /></Link> : null}</div></aside></> : null}
    </>
  );
}
