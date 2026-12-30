"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, LoaderCircle, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRentalStore } from "@/lib/store";

export default function LoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState("+880 ");
  const [sent, setSent] = useState(false);
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [countdown, setCountdown] = useState(0);
  const inputs = useRef<Array<HTMLInputElement | null>>([]);
  const setRole = useRentalStore((state) => state.setRole);
  const addSmsMessage = useRentalStore((state) => state.addSmsMessage);
  const setSmsInboxOpen = useRentalStore((state) => state.setSmsInboxOpen);
  const updateSmsStatus = useRentalStore((state) => state.updateSmsStatus);

  useEffect(() => {
    if (!sent || countdown <= 0) return;
    const timer = window.setTimeout(() => setCountdown((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [countdown, sent]);

  function sendOtp() {
    if (phone.replace(/\D/g, "").length < 10) {
      setError("সঠিক বাংলাদেশি মোবাইল নম্বর দিন।");
      return;
    }
    setError("");
    setSent(true);
    setCountdown(120);
    const digits = "482196";
    const id = `sms-login-${Date.now()}`;
    addSmsMessage({ id, event: "login-otp", recipient: phone, title: "লগইন OTP", message: `লগইন নিশ্চিত করতে এই কোডটি ব্যবহার করুন: ${digits}। কোডটি কাউকে দেবেন না।`, otp: digits, status: "Sending", createdAt: "এইমাত্র" });
    setSmsInboxOpen(true);
    window.setTimeout(() => updateSmsStatus(id, "Sent"), 900);
  }

  function verifyLogin() {
    const code = otp.join("");
    if (code.length !== 6) {
      setError("৬-সংখ্যার OTP দিন।");
      return;
    }
    setLoading(true);
    setError("");
    window.setTimeout(() => {
      setLoading(false);
      if (code !== "482196") {
        setError("OTP মিলেনি। SMS Inbox থেকে কোডটি দেখে আবার চেষ্টা করুন।");
        return;
      }
      setRole("Renter");
      router.push("/profile");
    }, 850);
  }

  return (
    <main className="auth-main">
      <section className="auth-card login-card">
        <Link className="auth-back" href="/"><ArrowLeft size={15} /> হোমে ফিরুন</Link>
        <div className="auth-trust-mark"><ShieldCheck size={23} /></div>
        <span className="eyebrow">Passwordless login</span>
        <h1>ফোন নম্বর দিয়ে লগইন</h1>
        <p className="auth-intro">পাসওয়ার্ড নয়—আপনার বাংলাদেশি মোবাইল নম্বর যাচাই করার OTP দিন।</p>
        <label className="auth-field"><span>মোবাইল নম্বর</span><div className="phone-input"><strong>BD</strong><input value={phone} onChange={(event) => { setPhone(event.target.value); setError(""); }} inputMode="tel" /></div></label>
        {!sent ? <button className="auth-primary" type="button" onClick={sendOtp}>OTP পাঠান <ArrowRight size={17} /></button> : (
          <>
            <div className="otp-grid" aria-label="লগইন OTP">{otp.map((digit, index) => <input key={index} ref={(element) => { inputs.current[index] = element; }} value={digit} maxLength={1} inputMode="numeric" onChange={(event) => {
              if (!/^\d?$/.test(event.target.value)) return;
              const next = [...otp]; next[index] = event.target.value; setOtp(next); setError("");
              if (event.target.value && index < 5) inputs.current[index + 1]?.focus();
            }} />)}</div>
            {error ? <p className="auth-inline-error">{error}</p> : null}
            <div className="otp-meta"><span>{countdown > 0 ? `OTP মেয়াদ: ${Math.floor(countdown / 60)}:${String(countdown % 60).padStart(2, "0")}` : "OTP-এর মেয়াদ শেষ"}</span><button type="button" disabled={countdown > 0} onClick={sendOtp}>OTP আবার পাঠান</button></div>
            <button className="auth-primary" type="button" onClick={verifyLogin} disabled={loading}>{loading ? <><LoaderCircle className="spin" size={16} /> লগইন চলছে…</> : <>লগইন করুন <ArrowRight size={17} /></>}</button>
          </>
        )}
      </section>
    </main>
  );
}
