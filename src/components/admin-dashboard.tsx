import Link from "next/link";
import { ArrowDownRight, ArrowRight, ArrowUpRight, BadgeCheck, CalendarDays, CheckCircle2, Clock3, CreditCard, PackageCheck, ShieldAlert, Users } from "lucide-react";
import { formatTaka } from "@/lib/format";

const stats = [
  { title: "Active bookings", value: "128", change: "+12.8%", icon: CalendarDays, tone: "green" },
  { title: "Pending reviews", value: "10", change: "Needs attention", icon: Clock3, tone: "amber" },
  { title: "Verified users", value: "1,284", change: "+8.2%", icon: Users, tone: "mint" },
  { title: "Rental volume", value: formatTaka(486500), change: "+14.6%", icon: CreditCard, tone: "green" },
];

const tasks = [
  { title: "NID verification review", person: "Mahmud Hasan", id: "ID-0842", date: "28 Dec, 9:42 AM", state: "Oldest" },
  { title: "New listing approval", person: "Canon EOS R6 Mark II", id: "LS-0219", date: "28 Dec, 10:18 AM", state: "Review" },
  { title: "Payout request · manual", person: "Karim Ahmed", id: "PY-0118", date: "28 Dec, 11:05 AM", state: "Pending" },
];

export function AdminDashboard() {
  return (
    <>
      <div className="admin-page-title"><div><span className="eyebrow">Wednesday, 30 December 2026</span><h1>Good morning, team</h1><p>Here’s the overview of your rental marketplace today.</p></div><button className="button button-primary compact-button"><CalendarDays size={16} /> Last 7 days</button></div>
      <section className="stat-grid">{stats.map(({ title, value, change, icon: Icon, tone }) => <article className="stat-card" key={title}><div className="stat-top"><span>{title}</span><span className={`stat-icon ${tone}`}><Icon size={18} /></span></div><strong className="stat-value">{value}</strong><span className={`stat-change ${change.startsWith("+") ? "positive" : "attention"}`}>{change.startsWith("+") ? <ArrowUpRight size={14} /> : <Clock3 size={13} />}{change}<small>{change.startsWith("+") ? " vs last week" : ""}</small></span></article>)}</section>
      <div className="dashboard-grid">
        <section className="admin-panel task-panel"><div className="panel-heading"><div><h2>Priority work list</h2><p>Oldest pending tasks first</p></div><Link className="admin-text-link" href="/admin/work-list">View all <ArrowRight size={14} /></Link></div><div className="task-list">{tasks.map((task, index) => <article className="task-row" key={task.id}><span className={`task-icon task-${index}`}><>{index === 0 ? <ShieldAlert size={17} /> : index === 1 ? <PackageCheck size={17} /> : <CreditCard size={17} />}</></span><div className="task-details"><strong>{task.title}</strong><span>{task.person} <i>·</i> {task.id}</span></div><div className="task-end"><small>{task.date}</small><span className={index === 0 ? "task-tag urgent" : "task-tag"}>{task.state}</span></div></article>)}</div><Link className="worklist-button" href="/admin/work-list"><CheckCircle2 size={15} /> Open work list <ArrowRight size={15} /></Link></section>
        <section className="admin-panel health-panel"><div className="panel-heading"><div><h2>Marketplace health</h2><p>Rental activity · this week</p></div><button className="dots-button" aria-label="More options">···</button></div><div className="chart-value"><strong>৳ 4,86,500</strong><span><ArrowUpRight size={14} /> 14.6%</span></div><div className="chart-wrap"><div className="chart-y"><span>৳ 5L</span><span>৳ 3L</span><span>৳ 1L</span><span>৳ 0</span></div><div className="chart"><div className="chart-gridline one" /><div className="chart-gridline two" /><div className="chart-gridline three" /><svg viewBox="0 0 450 150" preserveAspectRatio="none" aria-label="Weekly rental volume trend"><path d="M0,122 C38,118 42,92 78,100 S126,122 150,83 S188,78 218,91 S254,61 284,72 S321,92 344,50 S388,58 408,35 S433,46 450,20" /><path className="chart-fill" d="M0,122 C38,118 42,92 78,100 S126,122 150,83 S188,78 218,91 S254,61 284,72 S321,92 344,50 S388,58 408,35 S433,46 450,20 L450,150 L0,150 Z" /></svg><div className="chart-x"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></div></div></div><div className="chart-legend"><i /> Rental value <span>• Updated just now</span></div></section>
      </div>
      <section className="admin-panel booking-panel"><div className="panel-heading"><div><h2>Recent bookings</h2><p>Latest activity across the marketplace</p></div><Link className="admin-text-link" href="/admin/bookings">All bookings <ArrowRight size={14} /></Link></div><div className="table-scroll"><table className="admin-table"><thead><tr><th>Booking</th><th>Renter</th><th>Equipment</th><th>Amount</th><th>Status</th><th>Owner</th></tr></thead><tbody><tr><td className="table-id">#BK-24019</td><td>Rafi Ahmed</td><td>Sony A7 III + 50mm lens</td><td>{formatTaka(5400)}</td><td><span className="table-status paid"><i />Confirmed</span></td><td>Karim Ahmed</td></tr><tr><td className="table-id">#BK-24018</td><td>Nusrat Jahan</td><td>MacBook Pro 14″ · M2</td><td>{formatTaka(7500)}</td><td><span className="table-status pending"><i />Pickup today</span></td><td>Asif Rahman</td></tr><tr><td className="table-id">#BK-24017</td><td>Tanvir Hasan</td><td>RØDE Wireless GO II</td><td>{formatTaka(1700)}</td><td><span className="table-status paid"><i />Returned</span></td><td>Farhan Ahmed</td></tr></tbody></table></div></section>
      <div className="admin-footnote"><BadgeCheck size={15} /> Refunds and owner payouts require manual review. No funds are represented as held unless confirmed by the payment provider.<span><ArrowDownRight size={13} /> updated 2 min ago</span></div>
    </>
  );
}
