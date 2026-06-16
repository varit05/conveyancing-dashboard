import { memo, useMemo } from "react";
import { StatusBadge } from "../../../../components/shared/ui/StatusBadge";
import { formatCurrency, formatDate, daysBetween } from "../../../../utils/format";
import type { CaseData } from "../../../../data/models";

interface CaseHeaderProps {
  caseData: CaseData;
  progress: {
    total: number;
    completed: number;
    inProgress: number;
    blocked: number;
    percentage: number;
  };
}

export const CaseHeader = memo(function CaseHeader({ caseData, progress }: CaseHeaderProps) {
  const { case: caseRecord, property, parties } = caseData;
  const now = useMemo(() => new Date().toISOString(), []);
  const daysElapsed = useMemo(
    () => daysBetween(caseRecord.created_at, now),
    [caseRecord.created_at, now],
  );
  const daysUntilCompletion = useMemo(
    () => daysBetween(now, caseRecord.target_completion_date),
    [now, caseRecord.target_completion_date],
  );

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-8 mb-8 animate-fade-in shadow-soft relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-primary-50 rounded-full blur-3xl opacity-50 -mr-32 -mt-32" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent-50 rounded-full blur-3xl opacity-30 -ml-32 -mb-32" />

      <div className="relative">
        {/* Title row */}
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-8">
          <div>
            <div className="flex flex-wrap items-center gap-4 mb-3">
              <h1 className="text-3xl font-black text-slate-900 tracking-tight">
                {property.address.line_1}
              </h1>
              <StatusBadge status={caseRecord.status} size="md" />
            </div>
            <div className="flex items-center gap-2 text-slate-500 mb-2 font-medium">
              <span>🏠</span>
              <span>
                {property.address.line_2 ? `${property.address.line_2}, ` : ""}
                {property.address.city}, {property.address.county}{" "}
                {property.address.postcode}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Ref: {caseRecord.reference}</span>
              <span className="px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-bold text-slate-500 uppercase tracking-wider">{property.type.replace("_", " ")}</span>
              <span className="px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-bold text-slate-500 uppercase tracking-wider">{property.tenure}</span>
              <span className="px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-bold text-slate-500 uppercase tracking-wider">{property.bedrooms} Bedrooms</span>
            </div>
          </div>

          <div className="md:text-right bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
            <div className="text-sm text-slate-400 font-bold uppercase tracking-widest mb-1">Purchase Price</div>
            <div className="text-3xl font-black text-primary-600">
              {formatCurrency(property.price)}
            </div>
          </div>
        </div>

        {/* Key Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="glass-strong rounded-2xl p-5 border border-slate-100">
            <div className="text-xs text-slate-400 font-bold uppercase tracking-widest mb-2 flex items-center gap-2">
              <span className="w-2 h-2 bg-primary-400 rounded-full animate-pulse-soft" />
              Progress
            </div>
            <div className="flex items-end gap-2 mb-2">
              <span className="text-2xl font-black text-slate-900">{progress.percentage}%</span>
              <span className="text-xs text-slate-400 mb-1">of tasks</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
              <div
                className="h-full rounded-full bg-primary-500"
                style={{ width: `${progress.percentage}%` }}
              />
            </div>
          </div>

          <div className="glass-strong rounded-2xl p-5 border border-slate-100">
            <div className="text-xs text-slate-400 font-bold uppercase tracking-widest mb-2 flex items-center gap-2">
              <span className="w-2 h-2 bg-emerald-400 rounded-full" />
              Days Active
            </div>
            <div className="text-2xl font-black text-slate-900">{daysElapsed}</div>
            <div className="text-xs text-slate-400 mt-1">Since registration</div>
          </div>

          <div className="glass-strong rounded-2xl p-5 border border-slate-100">
            <div className="text-xs text-slate-400 font-bold uppercase tracking-widest mb-2 flex items-center gap-2">
              <span className="w-2 h-2 bg-amber-400 rounded-full" />
              Target
            </div>
            <div className="text-xl font-black text-slate-900 leading-tight">
              {formatDate(caseRecord.target_completion_date)}
            </div>
            <div className={`text-[10px] font-bold mt-1 uppercase tracking-tight ${daysUntilCompletion > 0 ? "text-amber-600" : "text-rose-600"}`}>
              {daysUntilCompletion > 0
                ? `${daysUntilCompletion} days left`
                : "Deadline passed"}
            </div>
          </div>

          <div className="glass-strong rounded-2xl p-5 border border-slate-100">
            <div className="text-xs text-slate-400 font-bold uppercase tracking-widest mb-2 flex items-center gap-2">
              <span className="w-2 h-2 bg-indigo-400 rounded-full" />
              Handler
            </div>
            <div className="text-lg font-bold text-slate-900 leading-tight truncate">
              {parties.buyer_conveyancer.handler}
            </div>
            <div className="text-[10px] text-slate-400 font-bold uppercase mt-1 truncate">
              {parties.buyer_conveyancer.firm}
            </div>
          </div>
        </div>

        {/* Info Pill Bar */}
        <div className="flex flex-wrap gap-2">
          <div className="px-4 py-2 bg-slate-50 rounded-full text-xs font-semibold text-slate-600 border border-slate-100 flex items-center gap-2">
            <span className="opacity-60">Buyer:</span> {parties.buyer.name}
          </div>
          <div className="px-4 py-2 bg-slate-50 rounded-full text-xs font-semibold text-slate-600 border border-slate-100 flex items-center gap-2">
            <span className="opacity-60">Seller:</span> {parties.seller.name}
          </div>
          <div className="px-4 py-2 bg-slate-50 rounded-full text-xs font-semibold text-slate-600 border border-slate-100 flex items-center gap-2">
            <span className="opacity-60">Lender:</span> {parties.mortgage_lender.name}
          </div>
        </div>
      </div>
    </div>
  );
});
