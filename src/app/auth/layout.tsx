"use client";

import Link from "next/link";
import { RoleSwitcher } from "@/components/role-switcher";
import { SmsInboxDrawer } from "@/components/sms-inbox";

export default function AuthLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="auth-shell">
      <header className="auth-header">
        <Link className="brand" href="/"><span className="brand-mark">ধা</span><span className="brand-word">ধার<small>RENT WITH CONFIDENCE</small></span></Link>
        <RoleSwitcher />
      </header>
      {children}
      <SmsInboxDrawer />
    </div>
  );
}
