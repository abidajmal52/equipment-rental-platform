"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, Bell, CalendarDays, ChevronDown, ClipboardList, CreditCard, LayoutDashboard, LifeBuoy, Menu, PackageCheck, ShieldCheck, Users, Workflow } from "lucide-react";
import { RoleSwitcher } from "@/components/role-switcher";
import { SmsInboxDrawer } from "@/components/sms-inbox";

const adminLinks = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/work-list", label: "Work List", icon: ClipboardList, count: "08" },
  { href: "/admin/identity-verification", label: "Identity Verification", icon: ShieldCheck, count: "04" },
  { href: "/admin/listing-reviews", label: "Listing Reviews", icon: PackageCheck, count: "06" },
  { href: "/admin/bookings", label: "Bookings", icon: CalendarDays },
  { href: "/admin/payments", label: "Payments", icon: CreditCard },
  { href: "/admin/handover-return", label: "Handover & Return", icon: Workflow },
  { href: "/admin/users", label: "User Management", icon: Users },
  { href: "/admin/notifications", label: "Notifications", icon: Bell },
  { href: "/admin/audit-activity", label: "Audit Activity", icon: Activity },
];

export function AdminShell({ children }: Readonly<{ children: React.ReactNode }>) {
  const pathname = usePathname();
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link href="/admin" className="admin-brand"><span className="brand-mark">ধা</span><span>ধার <small>OPERATIONS</small></span></Link>
        <div className="workspace-label">WORKSPACE <ChevronDown size={13} /></div>
        <nav className="admin-nav" aria-label="Admin navigation">{adminLinks.map(({ href, label, icon: Icon, count }) => <Link className={pathname === href ? "admin-nav-link active" : "admin-nav-link"} href={href} key={href}><Icon size={17} /><span>{label}</span>{count && <small>{count}</small>}</Link>)}</nav>
        <div className="sidebar-bottom"><div className="sidebar-help"><LifeBuoy size={17} /><span>Need help?<small>Contact operations support</small></span></div><div className="admin-user"><span className="admin-avatar">SA</span><span>System Admin<small>Operations team</small></span><Menu size={16} /></div></div>
      </aside>
      <div className="admin-main">
        <header className="admin-topbar"><div className="admin-breadcrumb"><span>Operations</span><span>/</span><strong>{adminLinks.find((link) => link.href === pathname)?.label ?? "Dashboard"}</strong></div><div className="admin-top-actions"><RoleSwitcher /><button className="icon-button" aria-label="Notifications"><Bell size={18} /><span className="notification-dot" /></button><span className="admin-avatar small-avatar">SA</span></div></header>
        <div className="admin-content">{children}</div>
      </div>
      <SmsInboxDrawer />
    </div>
  );
}
