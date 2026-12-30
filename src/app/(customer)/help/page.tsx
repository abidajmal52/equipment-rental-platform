import { ArrowUpRight, CircleHelp, Phone, ShieldCheck } from "lucide-react";

const helpItems = [
  ["কীভাবে ভাড়া নেব?", "পণ্য বাছুন, তারিখ ঠিক করুন এবং মালিকের সঙ্গে পিকআপের সময় মিলিয়ে নিন।"],
  ["পণ্য ফেরত দেওয়ার নিয়ম কী?", "পিকআপের সময় যে অবস্থায় পেয়েছেন, সেই অবস্থায় মালিককে সরাসরি বুঝিয়ে দিন।"],
  ["ফেরতে নতুন ক্ষতি বা অংশ অনুপস্থিত?", "Booking reference এবং handover/return-এর ছবি প্রস্তুত রাখুন। Help & Support-এর ফোন সহায়তা সময়ে operations team-এর সঙ্গে কথা বলুন; Q1-এ কোনো peer-to-peer chat নেই।"],
  ["পেমেন্ট বা বুকিংয়ে সমস্যা?", "পেমেন্ট provider-এ যাচাই ও refund/payout-এ admin-এর manual review প্রয়োজন। Screenshot একা payment confirmation নয়।"],
];

export default function HelpPage() {
  return <main className="page-wrap inner-page narrow-page"><div className="page-heading"><span className="eyebrow">আমরা পাশে আছি</span><h1>সহায়তা ও নিরাপত্তা</h1><p>ভাড়া নেওয়া ও দেওয়ার প্রতিটি ধাপে পরিষ্কার নিয়ম।</p></div><section className="help-callout"><Phone size={20} /><div><strong>ফোনে সহায়তা · সকাল ৯টা – রাত ৯টা</strong><p>বিরোধের সময় booking reference দিন এবং সরাসরি operations team-এর সঙ্গে কথা বলুন। এই Codespaces demo-তে কোনো বাস্তব helpline নম্বর configured নেই—ভুল বা ব্যক্তিগত নম্বর দেখানোর বদলে live service-এর verified contact ব্যবহার করুন।</p></div><ArrowUpRight size={17} /></section><div className="help-list">{helpItems.map(([title, detail]) => <article key={title}><CircleHelp size={18} /><div><strong>{title}</strong><p>{detail}</p></div></article>)}</div><div className="callout-warning"><ShieldCheck size={18} /><p>পিকআপ-অনলি সেবা। কোনো ডেলিভারি বা কুরিয়ার নেই। বুকিং সর্বোচ্চ ৭ দিনের জন্য করা যাবে।</p></div></main>;
}
