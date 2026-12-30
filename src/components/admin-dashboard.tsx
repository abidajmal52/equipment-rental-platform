"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { ArrowDownRight, ArrowRight, BadgeCheck, CalendarDays, CheckCircle2, Clock3, CreditCard, PackageCheck, ShieldAlert, Users } from "lucide-react";
import { formatTaka } from "@/lib/format";
import { useRentalStore } from "@/lib/store";
import { listings } from "@/lib/data";

const subscribeToClock = () => () => {};
const getDashboardDate = () => new Intl.DateTimeFormat("en-GB", { dateStyle: "full", timeZone: "Asia/Dhaka" }).format(new Date());

export function AdminDashboard() {
  const bookings = useRentalStore((state) => state.bookings);
  const payments = useRentalStore((state) => state.payments);
  const workTasks = useRentalStore((state) => state.workTasks);
  const publishedListings = useRentalStore((state) => state.publishedListings);
  const verificationName = useRentalStore((state) => state.verificationName);
  const verificationStatus = useRentalStore((state) => state.verificationStatus);
  const pendingTasks = workTasks.filter((task) => task.status !== "Completed").sort((a, b) => a.createdAt.localeCompare(b.createdAt)).slice(0, 3);
  const pendingCount = workTasks.filter((task) => task.status !== "Completed").length;
  const completedCount = workTasks.filter((task) => task.status === "Completed").length;
  const activeBookings = bookings.filter((booking) => booking.status === "Active rental" || booking.status === "Return pending").length;
  const verifiedUsers = new Set([...listings, ...publishedListings].map((listing) => listing.owner));
  if (verificationStatus === "Verified") verifiedUsers.add(verificationName);
  const rentalVolume = payments.filter((payment) => payment.status === "Payment successful").reduce((total, payment) => total + payment.rentalAmount, 0);
  const recentBookings = bookings.slice(0, 3);
  const today = useSyncExternalStore(subscribeToClock, getDashboardDate, () => "");
  const stats = [
    { title: "Active bookings", value: String(activeBookings), change: "Active or return pending", icon: CalendarDays, tone: "green" },
    { title: "Open work", value: String(pendingCount), change: "Needs attention", icon: Clock3, tone: "amber" },
    { title: "Verified users", value: String(verifiedUsers.size), change: "Verified owners and renters", icon: Users, tone: "mint" },
    { title: "Rental volume", value: formatTaka(rentalVolume), change: "Verified rental charges", icon: CreditCard, tone: "green" },
  ];

  return (
    <>
      <div className="admin-page-title"><div><span className="eyebrow">{today}</span><h1>Good morning, team</h1><p>Live overview of marketplace bookings, reviews and verified payments.</p></div><Link href="/admin/work-list" className="button button-primary compact-button"><CalendarDays size={16} /> Open work list</Link></div>
      <section className="stat-grid">{stats.map(({ title, value, change, icon: Icon, tone }, index) => <article className="stat-card" key={title}><div className="stat-top"><span>{title}</span><span className={`stat-icon ${tone}`}><Icon size={18} /></span></div><strong className="stat-value">{value}</strong><span className={`stat-change ${index === 1 ? "attention" : "positive"}`}>{index === 1 ? <Clock3 size={13} /> : <CheckCircle2 size={13} />}{change}<small>{index === 1 ? ` · ${completedCount} completed` : ""}</small></span></article>)}</section>
      <div className="dashboard-grid">
        <section className="admin-panel task-panel"><div className="panel-heading"><div><h2>Priority work list</h2><p>Oldest pending tasks first</p></div><Link className="admin-text-link" href="/admin/work-list">View all <ArrowRight size={14} /></Link></div><div className="task-list">{pendingTasks.map((task, index) => <article className="task-row" key={task.id}><span className={`task-icon task-${index}`}><>{index === 0 ? <ShieldAlert size={17} /> : index === 1 ? <PackageCheck size={17} /> : <CreditCard size={17} />}</></span><div className="task-details"><strong>{task.title}</strong><span>{task.relatedUser} <i>·</i> {task.reference}</span></div><div className="task-end"><small>{task.createdAt.replace("2026-", "")}</small><span className={task.priority === "High" ? "task-tag urgent" : "task-tag"}>{task.priority}</span></div></article>)}</div><Link className="worklist-button" href="/admin/work-list"><CheckCircle2 size={15} /> Open work list <ArrowRight size={15} /></Link></section>
        <section className="admin-panel health-panel"><div className="panel-heading"><div><h2>Marketplace health</h2><p>Verified rental charges · demo data</p></div><Link className="admin-text-link" href="/admin/payments">Payments <ArrowRight size={14} /></Link></div><div className="chart-value"><strong>{formatTaka(rentalVolume)}</strong><span><CheckCircle2 size={14} /> Verified</span></div><div className="chart-wrap"><div className="chart-y"><span>৳ 5L</span><span>৳ 3L</span><span>৳ 1L</span><span>৳ 0</span></div><div className="chart"><div className="chart-gridline one" /><div className="chart-gridline two" /><div className="chart-gridline three" /><svg viewBox="0 0 450 150" preserveAspectRatio="none" aria-label="Illustrative marketplace activity trend"><path d="M0,122 C38,118 42,92 78,100 S126,122 150,83 S188,78 218,91 S254,61 284,72 S321,92 344,50 S388,58 408,35 S433,46 450,20" /><path className="chart-fill" d="M0,122 C38,118 42,92 78,100 S126,122 150,83 S188,78 218,91 S254,61 284,72 S321,92 344,50 S388,58 408,35 S433,46 450,20 L450,150 L0,150 Z" /></svg><div className="chart-x"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></div></div></div><div className="chart-legend"><i /> Activity trend <span>• visual guide, not a time-series report</span></div></section>
      </div>
      <section className="admin-panel booking-panel"><div className="panel-heading"><div><h2>Recent bookings</h2><p>Latest persisted demo activity</p></div><Link className="admin-text-link" href="/admin/bookings">All bookings <ArrowRight size={14} /></Link></div><div className="table-scroll"><table className="admin-table"><thead><tr><th>Booking</th><th>Renter</th><th>Equipment</th><th>Amount</th><th>Status</th><th>Owner</th></tr></thead><tbody>{recentBookings.map((booking) => <tr key={booking.id}><td className="table-id">{booking.id}</td><td>{booking.renterName ?? "—"}</td><td>{booking.listing}</td><td>{formatTaka(booking.totalAmountSnapshot ?? booking.totalAmountPayable ?? booking.price)}</td><td><span className={`table-status ${booking.paymentStatus === "Paid" ? "paid" : "pending"}`}><i />{booking.status}</span></td><td>{booking.owner}</td></tr>)}</tbody></table></div></section>
      <div className="admin-footnote"><BadgeCheck size={15} /> Refunds and owner payouts require manual review. No funds are represented as held unless confirmed by the payment provider.<span><ArrowDownRight size={13} /> updated 2 min ago</span></div>
    </>
  );
}
