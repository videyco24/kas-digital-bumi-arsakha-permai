import { Cloud, CloudOff, Loader2, CheckCircle2 } from "lucide-react";
import { useSyncStatus } from "./cloudSync";

const VARIANTS = {
  loading: { label: "Memuat data...", Icon: Loader2, spin: true, className: "text-neutral-400" },
  saving: { label: "Menyimpan...", Icon: Loader2, spin: true, className: "text-amber-500" },
  saved: { label: "Tersimpan di database", Icon: CheckCircle2, spin: false, className: "text-emerald-600" },
  offline: { label: "Offline - tersimpan lokal", Icon: CloudOff, spin: false, className: "text-rose-600" },
} as const;

export default function SyncStatusBadge() {
  const { state, lastSavedAt } = useSyncStatus();
  const variant = VARIANTS[state] ?? VARIANTS.loading;
  const { label, Icon, spin, className } = variant;
  const title = lastSavedAt
    ? `Terakhir disimpan ${lastSavedAt.toLocaleTimeString("id-ID")}`
    : "Data otomatis disimpan ke database";

  return (
    <div
      role="status"
      aria-live="polite"
      title={title}
      className="flex items-center gap-2 rounded-full bg-white px-3.5 py-2.5 text-[11px] font-bold text-neutral-700 shadow-sm"
    >
      {state === "saved" ? (
        <Cloud className={`h-4 w-4 ${className}`} aria-hidden="true" />
      ) : (
        <Icon className={`h-4 w-4 ${className} ${spin ? "animate-spin" : ""}`} aria-hidden="true" />
      )}
      <span className="hidden md:inline">{label}</span>
      <span className="sr-only md:hidden">{label}</span>
    </div>
  );
}
