import { memo } from "react";

interface StatusBadgeProps {
  status: string;
  size?: "sm" | "md";
}

const statusStyles: Record<string, string> = {
  in_progress: "bg-primary-50 text-primary-700 border-primary-100",
  completed: "bg-emerald-50 text-emerald-700 border-emerald-100",
  on_hold: "bg-amber-50 text-amber-700 border-amber-100",
  cancelled: "bg-rose-50 text-rose-700 border-rose-100",
};

const statusDots: Record<string, string> = {
  in_progress: "bg-primary-500",
  completed: "bg-emerald-500",
  on_hold: "bg-amber-500",
  cancelled: "bg-rose-500",
};

const statusLabels: Record<string, string> = {
  in_progress: "In Progress",
  completed: "Completed",
  on_hold: "On Hold",
  cancelled: "Cancelled",
};

export const StatusBadge = memo(function StatusBadge({ status, size = "sm" }: StatusBadgeProps) {
  const style = statusStyles[status] || "bg-slate-50 text-slate-700 border-slate-200";
  const dot = statusDots[status] || "bg-slate-400";
  const label = statusLabels[status] || status;
  const sizeClass = size === "sm" ? "text-[10px] px-2.5 py-0.5" : "text-xs px-3 py-1";

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full font-bold uppercase tracking-wider border shadow-sm ${style} ${sizeClass}`}>
      <span className={`w-1 h-1 rounded-full ${dot} animate-pulse-soft`} />
      {label}
    </span>
  );
});
