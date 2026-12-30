import { BadgeCheck, Clock3, XCircle } from "lucide-react";
import type { VerificationStatus } from "@/lib/store";

export function VerificationBadge({
  status,
  compact = false,
}: {
  status: VerificationStatus;
  compact?: boolean;
}) {
  const copy =
    status === "Verified"
      ? "Verified"
      : status === "Rejected"
        ? "Verification rejected"
        : "Verification pending";
  const Icon = status === "Verified" ? BadgeCheck : status === "Rejected" ? XCircle : Clock3;
  return (
    <span className={`verification-badge ${status.toLowerCase()} ${compact ? "compact" : ""}`}>
      <Icon size={compact ? 12 : 14} />
      {status === "Verified" ? "যাচাইকৃত" : status === "Rejected" ? "বাতিল" : "যাচাই অপেক্ষমাণ"}
      <span className="verification-badge-en">{copy}</span>
    </span>
  );
}
