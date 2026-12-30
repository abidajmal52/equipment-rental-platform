"use client";

import { useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, Sparkles } from "lucide-react";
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
  );
}
