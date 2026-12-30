"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, LoaderCircle, RotateCcw, ShieldAlert } from "lucide-react";
import { useRentalStore, type SmsEvent, type SmsMessage } from "@/lib/store";

const eventCopy: Record<SmsEvent, { title: string; reason: string; message: string }> = {
  "registration-otp": { title: "নিবন্ধন OTP", reason: "নতুন ফোন নম্বরটি আপনার কিনা নিশ্চিত করতে এই ৬-সংখ্যার OTP পাঠানো হচ্ছে।", message: "নিবন্ধন সম্পন্ন করতে এই কোডটি ব্যবহার করুন" },
  "login-otp": { title: "লগইন OTP", reason: "আপনার অ্যাকাউন্টে নিরাপদে প্রবেশ নিশ্চিত করতে এই OTP পাঠানো হচ্ছে।", message: "লগইন সম্পন্ন করতে এই কোডটি ব্যবহার করুন" },
  "identity-update": { title: "পরিচয় যাচাই আপডেট", reason: "আপনার জাতীয় পরিচয়পত্রের যাচাই ফলাফলের বিবরণ পাঠানো হচ্ছে।", message: "আপনার পরিচয় যাচাই পর্যালোচনা হচ্ছে" },
  "listing-update": { title: "লিস্টিং অনুমোদন আপডেট", reason: "আপনার সরঞ্জামের লিস্টিং অনুমোদিত বা সংশোধনের প্রয়োজন—তার অবস্থার বিবরণ পাঠানো হচ্ছে।", message: "আপনার লিস্টিংয়ের অবস্থা আপডেট হয়েছে" },
  "rental-request": { title: "নতুন ভাড়া অনুরোধ", reason: "মালিককে নতুন ভাড়া অনুরোধ ও পিকআপের তথ্য জানাতে SMS পাঠানো হচ্ছে।", message: "আপনার সরঞ্জামে একটি নতুন ভাড়া অনুরোধ এসেছে" },
  "booking-update": { title: "বুকিং গ্রহণ বা প্রত্যাখ্যান", reason: "মালিকের বুকিং সিদ্ধান্ত জানাতে আপনাকে SMS পাঠানো হচ্ছে।", message: "আপনার বুকিংয়ের সিদ্ধান্ত আপডেট করা হয়েছে" },
  agreement: { title: "চুক্তি স্বাক্ষরের নির্দেশনা", reason: "হস্তান্তরের আগে ভাড়া চুক্তি স্বাক্ষরের নিরাপদ নির্দেশনা পাঠানো হচ্ছে।", message: "হস্তান্তরের আগে ভাড়া চুক্তি স্বাক্ষরের নির্দেশনা" },
  "payment-update": { title: "পেমেন্ট আপডেট", reason: "বুকিংয়ের পেমেন্ট রেকর্ড বা পর্যালোচনার অবস্থান জানাতে SMS পাঠানো হচ্ছে।", message: "আপনার বুকিংয়ের পেমেন্ট অবস্থান আপডেট হয়েছে" },
  handover: { title: "হস্তান্তর স্মরণিকা", reason: "নির্ধারিত পিকআপ সময় এবং চেকলিস্টটি মনে করিয়ে দিতে SMS পাঠানো হচ্ছে।", message: "আজকের হস্তান্তর ও চেকলিস্টের স্মরণিকা" },
  "return-update": { title: "ফেরত আপডেট", reason: "পণ্য ফেরত নেওয়া বা পর্যালোচনার অবস্থান জানাতে SMS পাঠানো হচ্ছে।", message: "আপনার পণ্য ফেরতের অবস্থান আপডেট হয়েছে" },
};

export function SmsFeedback({
  event,
  recipient = "+880 1712 345 428",
  compact = false,
}: {
  event: SmsEvent;
  recipient?: string;
  compact?: boolean;
}) {
  const [status, setStatus] = useState<"Idle" | "Sending" | "Sent" | "Failed" | "Resend available">("Idle");
  const [countdown, setCountdown] = useState(0);
  const attempts = useRef(0);
  const addSmsMessage = useRentalStore((state) => state.addSmsMessage);
  const updateSmsStatus = useRentalStore((state) => state.updateSmsStatus);
  const copy = eventCopy[event];

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = window.setTimeout(() => setCountdown((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [countdown]);

  function sendSms() {
    const otp = ["registration-otp", "login-otp"].includes(event)
      ? String(Math.floor(100000 + Math.random() * 900000))
      : undefined;
    const id = `sms-${Date.now()}-${attempts.current}`;
    const message: SmsMessage = {
      id,
      event,
      recipient,
      title: copy.title,
      message: otp ? `${copy.message}: ${otp}। কোডটি কাউকে দেবেন না।` : `${copy.message}।`,
      otp,
      status: "Sending",
      createdAt: "এইমাত্র",
    };
    setStatus("Sending");
    addSmsMessage(message);
    attempts.current += 1;
    window.setTimeout(() => {
      const shouldFail = attempts.current % 4 === 0;
      updateSmsStatus(id, shouldFail ? "Failed" : "Sent");
      setStatus(shouldFail ? "Failed" : "Sent");
      setCountdown(30);
      if (!shouldFail) window.setTimeout(() => setStatus("Resend available"), 30000);
    }, 1100);
  }

  return (
    <section className={compact ? "sms-feedback compact" : "sms-feedback"}>
      <div className="sms-feedback-main">
        <div className="sms-feedback-copy">
          <span className="sms-kicker">SMS নিরাপত্তা পরীক্ষা</span>
          <strong>{copy.title}</strong>
          <p>{copy.reason}</p>
        </div>
        {status === "Idle" || status === "Resend available" ? (
          <button className="sms-send-button" type="button" onClick={sendSms} disabled={countdown > 0}>
            {countdown > 0 ? `পুনরায় পাঠান · ${countdown}s` : "SMS পাঠান"}
          </button>
        ) : null}
      </div>
      {status !== "Idle" ? (
        <div className={`sms-status ${status.toLowerCase().replace(" ", "-")}`}>
          {status === "Sending" ? <LoaderCircle className="spin" size={15} /> : status === "Sent" ? <CheckCircle2 size={15} /> : status === "Failed" ? <ShieldAlert size={15} /> : <RotateCcw size={15} />}
          <span>
            {status === "Sending" && "SMS পাঠানো হচ্ছে…"}
            {status === "Sent" && `SMS পাঠানো হয়েছে · পুনরায় পাঠান ${countdown}s`}
            {status === "Failed" && "SMS পাঠাতে ব্যর্থ—নেটওয়ার্ক বা নম্বর পরীক্ষা করে আবার চেষ্টা করুন"}
            {status === "Resend available" && "এখন আবার পাঠানো যাবে"}
          </span>
          {status === "Failed" ? <button type="button" onClick={sendSms}>আবার চেষ্টা</button> : null}
        </div>
      ) : null}
    </section>
  );
}
