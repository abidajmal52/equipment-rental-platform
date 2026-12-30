"use client";

import { ArrowDown, ArrowRight, Download, Search } from "lucide-react";
import { WorkListView } from "@/components/work-list-view";
import { AdminIdentityReview } from "@/components/admin-identity-review";
import { AdminListingReview } from "@/components/admin-listing-review";
import { VerificationBadge } from "@/components/verification-badge";
import { useRentalStore } from "@/lib/store";

const sections = {
  "work-list": { title: "Work List", subtitle: "Review and resolve the oldest pending tasks first.", columns: ["Task", "Reference", "Submitted", "Priority", "Status"], rows: [["NID verification review", "ID-0842 · Mahmud Hasan", "28 Dec, 9:42 AM", "High", "Pending"], ["Listing approval", "LS-0219 · Canon EOS R6", "28 Dec, 10:18 AM", "Normal", "Pending"], ["Manual payout review", "PY-0118 · Karim Ahmed", "28 Dec, 11:05 AM", "Normal", "Pending"], ["Booking dispute call", "DS-0038 · Rafi Ahmed", "28 Dec, 12:25 PM", "High", "In progress"]] },
  "identity-verification": { title: "Identity Verification", subtitle: "Manually review NID details and selfie submissions.", columns: ["User", "Phone", "Submitted", "NID", "Status"], rows: [["Mahmud Hasan", "+880 17•• ••• 102", "28 Dec, 9:42 AM", "•••• •••• 1084", "Pending"], ["Sadia Rahman", "+880 18•• ••• 225", "28 Dec, 8:20 AM", "•••• •••• 4019", "Pending"], ["Imran Hossain", "+880 19•• ••• 640", "27 Dec, 4:05 PM", "•••• •••• 8820", "Review"]] },
  "listing-reviews": { title: "Listing Reviews", subtitle: "Check product condition, owner details, and pickup information.", columns: ["Listing", "Owner", "Category", "Submitted", "Status"], rows: [["Canon EOS R6 Mark II", "Mahmud Hasan", "Camera", "28 Dec, 10:18 AM", "Pending"], ["Bosch GSB 18V Drill Kit", "Imran Hossain", "Tools", "28 Dec, 8:04 AM", "Pending"], ["Epson EB-FH52 Projector", "Farzana Akter", "Projectors", "27 Dec, 6:50 PM", "Review"]] },
  bookings: { title: "Bookings", subtitle: "Track pickup, return, and payment-confirmed reservations.", columns: ["Booking", "Renter", "Equipment", "Dates", "Status"], rows: [["BK-24019 · Rafi Ahmed", "Rafi Ahmed", "Sony A7 III + 50mm lens", "3 – 5 January", "Confirmed"], ["BK-24018 · Nusrat Jahan", "Nusrat Jahan", "MacBook Pro 14″ · M2", "30 Dec – 2 Jan", "Pickup today"], ["BK-24017 · Tanvir Hasan", "Tanvir Hasan", "RØDE Wireless GO II", "27 – 29 December", "Returned"]] },
  payments: { title: "Payments", subtitle: "Review booking payments and manually process any refunds or payouts.", columns: ["Payment", "Booking", "Amount", "Method", "Status"], rows: [["PM-24119", "BK-24019", "৳ 5,400", "bKash", "Paid"], ["PM-24118", "BK-24018", "৳ 7,500", "Card", "Paid"], ["PY-0118 · Karim Ahmed", "BK-23998", "৳ 8,200", "Manual payout", "Pending"]] },
  "handover-return": { title: "Handover & Return", subtitle: "Review pickup and return records; custody logs are append-only.", columns: ["Booking", "Equipment", "Renter", "Handover", "Return"], rows: [["BK-24019", "Sony A7 III", "Rafi Ahmed", "3 January · 10:00 AM", "5 January · Due"], ["BK-24018", "MacBook Pro 14″", "Nusrat Jahan", "30 December · 2:00 PM", "2 January · Due"], ["BK-24017", "RØDE Wireless GO II", "Tanvir Hasan", "27 December · Complete", "29 December · Complete"]] },
  users: { title: "User Management", subtitle: "Manage marketplace membership and verification status.", columns: ["User", "Phone", "Role", "Joined", "Verification"], rows: [["Karim Ahmed", "+880 17•• ••• 428", "Owner", "12 Mar 2024", "Verified"], ["Rafi Ahmed", "+880 18•• ••• 610", "Renter", "4 Apr 2024", "Verified"], ["Mahmud Hasan", "+880 17•• ••• 102", "Owner", "28 Dec 2025", "Pending"]] },
  notifications: { title: "Notifications", subtitle: "Monitor critical service updates and account communications.", columns: ["Notification", "Recipient", "Channel", "Sent", "Status"], rows: [["Booking confirmed · BK-24019", "Rafi Ahmed", "SMS", "Today, 10:20 AM", "Delivered"], ["Identity review required", "Operations team", "In-app", "Today, 9:42 AM", "Unread"], ["Return reminder · BK-24017", "Tanvir Hasan", "SMS", "29 Dec, 8:00 AM", "Delivered"]] },
  "audit-activity": { title: "Audit Activity", subtitle: "Read-only record of important actions across operations.", columns: ["Activity", "Actor", "Reference", "Timestamp", "Record"], rows: [["Identity status changed to verified", "Admin · S. Akter", "ID-0839", "Today, 9:12 AM", "Immutable"], ["Booking payment confirmed", "System · Provider", "BK-24019", "Today, 8:45 AM", "Immutable"], ["Handover agreement accepted", "Rafi Ahmed + Karim", "BK-24018", "Yesterday, 2:08 PM", "Immutable"]] },
} as const;

type SectionKey = keyof typeof sections;

export function AdminTablePage({ section }: { section: SectionKey }) {
  const content = sections[section];
  const verificationStatus = useRentalStore((state) => state.verificationStatus);
  if (section === "work-list") return <WorkListView />;
  if (section === "identity-verification") return <AdminIdentityReview />;
  if (section === "listing-reviews") return <AdminListingReview />;
  if (section === "handover-return") {
    return (
      <>
        <div className="admin-page-title"><div><span className="eyebrow">Custody operations</span><h1>Handover & Return</h1><p>Review pickup and return records. Renter identity is revealed only for handover controls.</p></div></div>
        <section className="handover-admin-grid">
          {[
            ["BK-24019", "Sony A7 III", "Rafi Ahmed", "3 January · 10:00 AM", "5 January · Due"],
            ["BK-24018", "MacBook Pro 14″", "Nusrat Jahan", "30 December · 2:00 PM", "2 January · Due"],
            ["BK-24017", "RØDE Wireless GO II", "Tanvir Hasan", "27 December · Complete", "29 December · Complete"],
          ].map((row) => (
            <article className="handover-admin-card" key={row[0]}>
              <div className="handover-card-head"><div><span>{row[0]}</span><strong>{row[1]}</strong></div><VerificationBadge status={row[2] === "Rafi Ahmed" ? verificationStatus : "Verified"} compact /></div>
              <dl><div><dt>Renter</dt><dd>{row[2]}</dd></div><div><dt>Handover</dt><dd>{row[3]}</dd></div><div><dt>Return</dt><dd>{row[4]}</dd></div></dl>
            </article>
          ))}
        </section>
      </>
    );
  }
  return <><div className="admin-page-title"><div><span className="eyebrow">Marketplace operations</span><h1>{content.title}</h1><p>{content.subtitle}</p></div><button className="button button-outline compact-button"><Download size={15} /> Export</button></div><section className="admin-panel admin-list-panel"><div className="admin-list-toolbar"><div className="admin-search"><Search size={16} /><input placeholder="Search records..." aria-label="Search records" /></div><button className="button button-outline compact-button">All status <ArrowDown size={14} /></button></div><div className="table-scroll"><table className="admin-table large-table"><thead><tr>{content.columns.map((column) => <th key={column}>{column}</th>)}<th /></tr></thead><tbody>{content.rows.map((row) => <tr key={row[0]}>{row.map((value, index) => <td className={index === 0 ? "table-id" : ""} key={`${row[0]}-${index}`}>{value}</td>)}<td><button className="row-action" aria-label={`Open ${row[0]}`}><ArrowRight size={15} /></button></td></tr>)}</tbody></table></div><div className="table-pagination"><span>Showing 1–{content.rows.length} of 24 records</span><button disabled>Previous</button><button>Next <ArrowRight size={13} /></button></div></section></>;
}
