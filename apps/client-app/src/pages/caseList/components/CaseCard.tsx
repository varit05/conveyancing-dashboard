import { memo } from "react";
import { Link } from "react-router-dom";

import { formatCurrency, formatDate } from "../../../utils/format";
import type { CaseSummary } from "../../../data/models";
import { StatusBadge } from "../../../components/shared/ui/StatusBadge";

interface CaseCardProps {
  caseSummary: CaseSummary;
}

export const CaseCard = memo(function CaseCard({ caseSummary }: CaseCardProps) {
  const {
    id,
    reference,
    propertyAddress,
    price,
    status,
    targetCompletionDate,
    overallProgress,
    tasksCompleted,
    tasksTotal,
  } = caseSummary;

  return (
    <Link
      to={`/case/${id}`}
      className="group block bg-white rounded-2xl border border-slate-200 p-6 card-hover animate-slide-up no-underline relative overflow-hidden"
    >
      <div className="flex items-start justify-between mb-5">
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-bold text-slate-900 mb-1 truncate pr-2 group-hover:text-primary-600 transition-colors">
            {propertyAddress}
          </h3>
          <p className="text-xs font-medium text-slate-400 tracking-wider uppercase">
            Ref: {reference}
          </p>
        </div>
        <StatusBadge status={status} />
      </div>

      <div className="flex items-center gap-4 mb-6">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center text-sm">
            💰
          </div>
          <span className="font-bold text-slate-800">
            {formatCurrency(price)}
          </span>
        </div>
        <div className="w-px h-8 bg-slate-100 hidden sm:block"></div>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center text-sm">
            📅
          </div>
          <span className="text-sm text-slate-500 font-medium">
            Target: {formatDate(targetCompletionDate)}
          </span>
        </div>
      </div>

      <div className="pt-5 border-t border-slate-50">
        <div className="flex items-center justify-between text-xs font-semibold mb-2">
          <span className="text-slate-400 uppercase tracking-tight">
            Progress{" "}
            <span className="text-slate-600 ml-1">
              {tasksCompleted} / {tasksTotal} tasks
            </span>
          </span>
          <span className="text-primary-600">{overallProgress}%</span>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-primary-500 to-primary-600 transition-all duration-1000 ease-out"
            style={{ width: `${overallProgress}%` }}
          />
        </div>
      </div>
    </Link>
  );
});
