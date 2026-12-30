"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, BadgeCheck, LoaderCircle, ShieldCheck } from "lucide-react";
import { useRentalStore } from "@/lib/store";

export default function SignupPage() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [phone, setPhone] = useState("+880 ");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [expiry, setExpiry] = useState(120);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [error, setError] = useState("");
  const [locked, setLocked] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const inputs = useRef<Array<HTMLInputElement | null>>([]);
  const setPhoneStore = useRentalStore((state) => state.setPhone);
  const setRole = useRentalStore((state) => state.setRole);
  const addSmsMessage = useRentalStore((state) => state.addSmsMessage);
  const setSmsInboxOpen = useRentalStore((state) => state.setSmsInboxOpen);
  const updateSmsStatus = useRentalStore((state) => state.updateSmsStatus);

  useEffect(() => {
    if (step !== 2 || expiry <= 0) return;
    const timer = window.setTimeout(() => setExpiry((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [expiry, step]);

  function sendOtp() {
    const digits = "482196";
    const id = `sms-signup-${Date.now()}`;
    addSmsMessage({ id, event: "registration-otp", recipient: phone || "+880", title: "নিবন্ধন OTP", message: `নিবন্ধন সম্পন্ন করতে এই কোডটি ব্যবহার করুন: ${digits}। কোডটি কাউকে দেবেন না।`, otp: digits, status: "Sending", createdAt: "এইমাত্র" });
    setSmsInboxOpen(true);
    window.setTimeout(() => updateSmsStatus(id, "Sent"), 900);
  }

  function continuePhone() {
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10) {
      setError("সঠিক বাংলাদেশি মোবাইল নম্বর দিন।");
      return;
    }
    setPhoneStore(phone);
    setError("");
    setExpiry(120);
    setOtp(["", "", "", "", "", ""]);
    setStep(2);
    sendOtp();
  }

  function resendOtp() {
    if (expiry > 0) return;
    setExpiry(120);
    setWrongAttempts(0);
    setLocked(false);
    setError("");
    sendOtp();
  }

  function verifyOtp() {
    if (locked) return;
    const code = otp.join("");
    if (code.length !== 6) {
      setError("৬-সংখ্যার OTP সম্পূর্ণভাবে দিন।");
      return;
    }
    setVerifying(true);
    setError("");
    window.setTimeout(() => {
      setVerifying(false);
      if (code !== "482196") {
        const next = wrongAttempts + 1;
        setWrongAttempts(next);
        setError(next >= 3 ? "৩বার ভুল OTP দিয়েছেন। নিরাপত্তার জন্য সাময়িকভাবে লক করা হয়েছে।" : `ভুল OTP। আর ${3 - next}বার চেষ্টা করতে পারবেন।`);
        if (next >= 3) setLocked(true);
        return;
      }
      setStep(3);
      setRole("Renter");
    }, 850);
  }

  function updateOtp(index: number, value: string) {
    if (!/^\d?$/.test(value) || locked) return;
    const next = [...otp];
    next[index] = value;
    setOtp(next);
    if (value && index < 5) inputs.current[index + 1]?.focus();
  }

  return (
    <main className="auth-main">
      <section className="auth-card">
        {step === 1 ? (
          <>
            <Link className="auth-back" href="/"><ArrowLeft size={15} /> হোমে ফিরুন</Link>
            <div className="auth-trust-mark"><ShieldCheck size={23} /></div>
            <span className="eyebrow">নিরাপদ শুরু</span>
            <h1>স্বাগতম — আপনার পরিচয় যাচাই করি</h1>
            <p className="auth-intro">বাংলাদেশি ফোন নম্বর দিয়ে নিরাপদে একাউন্ট তৈরি করুন। ভাড়ার তথ্য ও যোগাযোগ সুরক্ষিত থাকবে।</p>
            <label className="auth-field"><span>মোবাইল নম্বর</span><div className="phone-input"><strong>BD</strong><input value={phone} onChange={(event) => { setPhone(event.target.value); setError(""); }} inputMode="tel" placeholder="+880 1XXX XXX XXX" /></div></label>
            {error ? <p className="auth-inline-error">{error}</p> : null}
            <button className="auth-primary" type="button" onClick={continuePhone}>Continue <ArrowRight size={17} /></button>
            <p className="auth-legal">চালিয়ে গেলে আপনি <Link href="/help">Terms</Link> ও <Link href="/help">Privacy Policy</Link>-তে সম্মত হচ্ছেন।</p>
          </>
        ) : null}
        {step === 2 ? (
          <>
            <button className="auth-back" type="button" onClick={() => setStep(1)}><ArrowLeft size={15} /> ফোন নম্বর বদলান</button>
            <span className="eyebrow">নিরাপদ OTP যাচাই</span>
            <h1>মোবাইল যাচাই করুন</h1>
            <p className="auth-intro">{phone}-এ ৬-সংখ্যার OTP পাঠানো হয়েছে। এটি আপনার নম্বরের মালিকানা নিশ্চিত করতে লাগবে।</p>
            <div className="otp-grid" aria-label="৬-সংখ্যার OTP">{otp.map((digit, index) => <input key={index} ref={(element) => { inputs.current[index] = element; }} value={digit} onChange={(event) => updateOtp(index, event.target.value)} inputMode="numeric" maxLength={1} disabled={locked} aria-label={`OTP digit ${index + 1}`} />)}</div>
            {error ? <p className={locked ? "auth-inline-error locked" : "auth-inline-error"}>{error}</p> : null}
            <div className="otp-meta">
              {expiry > 0 ? <span>OTP মেয়াদ শেষ: <strong>{Math.floor(expiry / 60)}:{String(expiry % 60).padStart(2, "0")}</strong></span> : <span>OTP-এর মেয়াদ শেষ হয়েছে</span>}
              <button type="button" disabled={expiry > 0 && !locked} onClick={resendOtp}>OTP আবার পাঠান</button>
            </div>
            {wrongAttempts > 0 && wrongAttempts < 3 ? <p className="attempt-copy">{3 - wrongAttempts}টি চেষ্টা বাকি</p> : null}
            <button className="auth-primary" type="button" onClick={verifyOtp} disabled={locked || verifying}>{verifying ? <><LoaderCircle className="spin" size={16} /> যাচাই চলছে…</> : <>OTP যাচাই করুন <ArrowRight size={17} /></>}</button>
            <button className="edit-phone" type="button" onClick={() => setStep(1)}>ফোন নম্বর সম্পাদনা করুন</button>
          </>
        ) : null}
        {step === 3 ? (
          <div className="auth-success">
            <span className="auth-success-icon"><BadgeCheck size={29} /></span>
            <span className="eyebrow">নিবন্ধন সম্পন্ন</span>
            <h1>স্বাগতম!</h1>
            <p>আপনার মোবাইল নম্বর যাচাই হয়েছে। এখন আপনার পরিচয় যাচাই করতে NID ও লাইভ সেলফি জমা দিন।</p>
            <Link className="auth-primary" href="/verification/consent">Identity Verification এ যান <ArrowRight size={17} /></Link>
          </div>
        ) : null}
      </section>
    </main>
  );
}
