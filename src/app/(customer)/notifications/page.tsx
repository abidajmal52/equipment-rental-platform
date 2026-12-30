import { Bell, CalendarDays, CheckCircle2, ShieldCheck } from "lucide-react";

const notices = [
  { icon: CalendarDays, title: "আপনার বুকিং নিশ্চিত হয়েছে", detail: "Sony A7 III · মালিক Karim-এর সঙ্গে পিকআপের সময় ঠিক করে নিন।", time: "আজ, সকাল ১০:২০", tone: "green" },
  { icon: ShieldCheck, title: "পরিচয় যাচাই সম্পন্ন", detail: "আপনার প্রোফাইল এখন যাচাইকৃত।", time: "গতকাল", tone: "mint" },
  { icon: CheckCircle2, title: "ফেরত দেওয়ার তারিখ মনে রাখুন", detail: "DJI Mini 3 Pro ফেরত দেওয়ার দিন ৫ জানুয়ারি।", time: "২ দিন আগে", tone: "amber" },
];

export default function NotificationsPage() {
  return <main className="page-wrap inner-page narrow-page"><div className="page-heading"><span className="eyebrow">আপডেট ও মনে করিয়ে দেওয়া</span><h1>নোটিফিকেশন</h1><p>আপনার বুকিং ও অ্যাকাউন্টের প্রয়োজনীয় আপডেট।</p></div><section className="notification-list">{notices.map(({ icon: Icon, title, detail, time, tone }) => <article className="notification-row" key={title}><span className={`notification-icon ${tone}`}><Icon size={19} /></span><div><strong>{title}</strong><p>{detail}</p><small>{time}</small></div><span className="unread-dot" /></article>)}</section><div className="empty-hint"><Bell size={16} /> গুরুত্বপূর্ণ আপডেট এলে এখানেই দেখতে পাবেন।</div></main>;
}
