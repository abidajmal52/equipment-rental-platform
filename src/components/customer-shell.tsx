"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { Bell, CalendarDays, Compass, House, Plus, UserRound } from "lucide-react";
import { RoleSwitcher } from "@/components/role-switcher";
import { SmsInboxDrawer } from "@/components/sms-inbox";

const primaryLinks = [
  { href: "/", label: "হোম", english: "Home", icon: House },
  { href: "/explore", label: "খুঁজুন", english: "Explore", icon: Compass },
  { href: "/bookings", label: "বুকিং", english: "Bookings", icon: CalendarDays },
  { href: "/list-item", label: "তালিকাভুক্ত", english: "List item", icon: Plus },
  { href: "/profile", label: "প্রোফাইল", english: "Profile", icon: UserRound },
];

function DesktopNavigation() {
  const pathname = usePathname();
  const isActive = (href: string) => href === "/" ? pathname === "/" : pathname.startsWith(href);
  return <nav className="desktop-nav" aria-label="প্রধান নেভিগেশন">{primaryLinks.map(({ href, english }) => <Link className={isActive(href) ? "nav-link active" : "nav-link"} href={href} key={href}>{english}</Link>)}</nav>;
}

function MobileNavigation() {
  const pathname = usePathname();
  const isActive = (href: string) => href === "/" ? pathname === "/" : pathname.startsWith(href);
  return <nav className="mobile-nav" aria-label="মোবাইল নেভিগেশন">{primaryLinks.map(({ href, label, icon: Icon }) => <Link className={isActive(href) ? "mobile-nav-link active" : "mobile-nav-link"} href={href} key={href}><Icon size={19} strokeWidth={isActive(href) ? 2.3 : 1.8} /><span>{label}</span></Link>)}</nav>;
}

function NavigationFallback({ mobile = false }: { mobile?: boolean }) {
  return <nav className={mobile ? "mobile-nav" : "desktop-nav"} aria-label="প্রধান নেভিগেশন">{primaryLinks.map(({ href, label, english }) => <Link className={mobile ? "mobile-nav-link" : "nav-link"} href={href} key={href}>{mobile ? label : english}</Link>)}</nav>;
}

export function CustomerShell({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <Link className="brand" href="/" aria-label="Dhar home"><span className="brand-mark">ধা</span><span className="brand-word">ধার<small>RENT WITH CONFIDENCE</small></span></Link>
          <Suspense fallback={<NavigationFallback />}><DesktopNavigation /></Suspense>
          <div className="header-actions"><Link className="icon-button notification-button" href="/notifications" aria-label="Notifications"><Bell size={18} /><span className="notification-dot" /></Link><Suspense fallback={<span className="role-switcher-fallback" />}><RoleSwitcher /></Suspense></div>
        </div>
      </header>
      <div className="mobile-role"><Suspense fallback={<span className="role-switcher-fallback" />}><RoleSwitcher /></Suspense></div>
      {children}
      <Suspense fallback={<NavigationFallback mobile />}><MobileNavigation /></Suspense>
      <SmsInboxDrawer />
      <footer className="site-footer"><span>© ২০২৫ ধার · ভরসার ভিত্তিতে ভাড়া</span><span>ঢাকা, বাংলাদেশ</span><Link href="/help">সহায়তা ও নিরাপত্তা</Link></footer>
    </>
  );
}
