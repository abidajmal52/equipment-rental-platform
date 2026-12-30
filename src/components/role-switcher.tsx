"use client";

import { useState, useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, CircleDollarSign, MessageSquareText, Sparkles } from "lucide-react";
import { useRentalStore, type DemoRole } from "@/lib/store";

const roles: { value: DemoRole; label: string }[] = [
  { value: "Guest", label: "Guest" },
  { value: "Renter", label: "Renter: Rafi" },
  { value: "Owner", label: "Owner: Karim" },
  { value: "Admin", label: "Admin" },
];

const subscribe = () => () => {};

export function RoleSwitcher() {
  const role = useRentalStore((state) => state.role);
  const setRole = useRentalStore((state) => state.setRole);
  const setSmsInboxOpen = useRentalStore((state) => state.setSmsInboxOpen);
  const paymentOutcome = useRentalStore((state) => state.paymentSimulationOutcome);
  const setPaymentOutcome = useRentalStore((state) => state.setPaymentSimulationOutcome);
  const holdConfirmed = useRentalStore((state) => state.paymentSimulationHeldFundsConfirmed);
  const setHoldConfirmed = useRentalStore((state) => state.setPaymentSimulationHeldFundsConfirmed);
  const [paymentControlsOpen, setPaymentControlsOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const ready = useSyncExternalStore(subscribe, () => true, () => false);

  function changeRole(value: string) {
    const selectedRole = roles.find((option) => option.value === value)?.value;
    if (!selectedRole) return;
    setRole(selectedRole);
    if (selectedRole === "Admin" && !pathname.startsWith("/admin")) {
      router.push("/admin");
    } else if (selectedRole !== "Admin" && pathname.startsWith("/admin")) {
      router.push("/");
    }
  }

  return (
    <>
    <div className="demo-bar-actions">
    <button className="sms-inbox-button" type="button" onClick={() => setSmsInboxOpen(true)} aria-label="Open Simulated SMS Inbox"><MessageSquareText size={15} /><span>SMS</span></button>
    <div className="payment-demo-wrap">
      <button className="payment-demo-trigger" type="button" aria-expanded={paymentControlsOpen} onClick={() => setPaymentControlsOpen(!paymentControlsOpen)}><CircleDollarSign size={14} /><span>Pay test</span></button>
      {paymentControlsOpen ? (
        <section className="payment-demo-popover" aria-label="Payment simulation controls">
          <strong>Payment simulation</strong>
          <label><span>Provider result</span><select value={paymentOutcome} onChange={(event) => { const value = event.target.value; if (value === "success" || value === "pending" || value === "failed") setPaymentOutcome(value); }}><option value="success">Success · verify first</option><option value="pending">Pending</option><option value="failed">Failed</option></select></label>
          <label className="payment-demo-hold"><input type="checkbox" checked={holdConfirmed} onChange={(event) => setHoldConfirmed(event.target.checked)} /><span>Provider explicitly confirms held funds</span></label>
          <small>Only verified provider results mark a booking Paid. Held status requires this confirmation.</small>
        </section>
      ) : null}
    </div>
    <label className="role-switcher" aria-label="Demo role switcher">
      <Sparkles size={13} />
      <span className="role-label">Demo</span>
      <select
        value={ready ? role : "Guest"}
        onChange={(event) => changeRole(event.target.value)}
        aria-label="Choose demo role"
      >
        {roles.map((option) => <option value={option.value} key={option.value}>{option.label}</option>)}
      </select>
      <ChevronDown size={13} className="role-chevron" />
    </label>
    </div>
    </>
  );
}
