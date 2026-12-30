"use client";

import { MessageSquareText, ShieldCheck, X } from "lucide-react";
import { useRentalStore } from "@/lib/store";
import { maskPhoneRecipient } from "@/lib/privacy";

export function SmsInboxDrawer() {
  const open = useRentalStore((state) => state.smsInboxOpen);
  const setOpen = useRentalStore((state) => state.setSmsInboxOpen);
  const messages = useRentalStore((state) => state.smsMessages);

  return (
    <>
      {open ? <button className="drawer-backdrop" type="button" aria-label="Close SMS inbox" onClick={() => setOpen(false)} /> : null}
      <aside className={open ? "sms-drawer open" : "sms-drawer"} aria-hidden={!open} aria-label="Simulated SMS Inbox">
        <div className="sms-drawer-head">
          <div><span className="sms-kicker">DEMO INBOX</span><h2><MessageSquareText size={18} /> Simulated SMS Inbox</h2></div>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close SMS inbox"><X size={18} /></button>
        </div>
        <div className="sms-drawer-phone">
          <ShieldCheck size={15} /><span>এখানে পরীক্ষামূলক SMS ও ৬-সংখ্যার OTP দেখা যাবে।</span>
        </div>
        <div className="sms-message-list">
          {messages.length ? messages.map((message) => (
            <article className="sms-message" key={message.id}>
              <div className="sms-message-meta"><strong>{message.title}</strong><span className={`sms-delivery ${message.status.toLowerCase()}`}>{message.status === "Sent" ? "পাঠানো" : message.status === "Sending" ? "পাঠানো হচ্ছে" : "ব্যর্থ"}</span></div>
              <p>{message.message}</p>
              {message.otp ? <div className="sms-otp"><span>OTP</span><strong>{message.otp}</strong></div> : null}
              <small>{maskPhoneRecipient(message.recipient)} · {message.createdAt}</small>
            </article>
          )) : <div className="sms-empty">কোনো SMS নেই।</div>}
        </div>
      </aside>
    </>
  );
}
