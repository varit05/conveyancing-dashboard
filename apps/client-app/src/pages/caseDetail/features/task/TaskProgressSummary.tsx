import { memo } from "react";
import type { Task } from "../../../../data/models";
import { getTasksByCategory, getCategoryLabel, getCategoryOrder } from "../../../../data/transforms";

interface TaskProgressSummaryProps {
  tasks: Task[];
}

const statusColors: Record<string, string> = {
  completed: "bg-green-500",
  in_progress: "bg-blue-500",
  in_review: "bg-purple-500",
  blocked: "bg-red-500",
  not_started: "bg-gray-200",
};

const statusBg: Record<string, string> = {
  completed: "bg-green-50 border-green-200",
  in_progress: "bg-blue-50 border-blue-200",
  in_review: "bg-purple-50 border-purple-200",
  blocked: "bg-red-50 border-red-200",
  not_started: "bg-white border-gray-200",
};

const statusLabels: Record<string, string> = {
  completed: "Complete",
  in_progress: "In Progress",
  in_review: "In Review",
  blocked: "Blocked",
  not_started: "Not Started",
};

export const TaskProgressSummary = memo(function TaskProgressSummary({ tasks }: TaskProgressSummaryProps) {
  const byCategory = getTasksByCategory(tasks);
  const categories = Array.from(byCategory.keys()).sort(
    (a, b) => getCategoryOrder(a) - getCategoryOrder(b),
  );

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-10 shadow-soft relative overflow-hidden">
      {/* Decorative accent */}
      <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-primary-400 via-primary-500 to-accent-500" />
      
      <h2 className="text-xl font-black text-slate-900 mb-10 flex items-center gap-3">
        <div className="w-1.5 h-6 bg-primary-500 rounded-full" />
        Task Progress by Category
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-12">
        {categories.map((category) => {
          const catTasks = byCategory.get(category) || [];
          const completed = catTasks.filter(
            (t) => t.status === "completed",
          ).length;
          const total = catTasks.length;
          const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

          return (
            <div key={category} className="group">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-black text-slate-400 uppercase tracking-widest">
                  {getCategoryLabel(category)}
                </span>
                <span className="text-[10px] font-bold text-primary-600 bg-primary-50 px-2 py-0.5 rounded-full border border-primary-100">
                  {completed} / {total}
                </span>
              </div>
              
              <div className="flex items-center gap-4 mb-4">
                <div className="flex-1 bg-slate-100 rounded-full h-2.5 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-primary-500 to-primary-600 transition-all duration-1000 ease-out"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="text-xs font-black text-slate-900 w-8 text-right">{pct}%</span>
              </div>

              <div className="flex flex-wrap gap-2">
                {catTasks.map((task) => (
                  <div
                    key={task.id}
                    className={`px-3 py-1.5 rounded-xl border text-[10px] font-bold tracking-tight transition-all duration-300 hover:scale-[1.02] cursor-default flex items-center gap-2 ${
                      statusBg[task.status] || "bg-slate-50 border-slate-200"
                    }`}
                    title={`${task.title} — ${statusLabels[task.status] || task.status}`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        statusColors[task.status] || "bg-slate-400"
                      } ${task.status === 'in_progress' ? 'animate-pulse' : ''}`}
                    />
                    <span className="text-slate-700 truncate max-w-[140px]">
                      {task.title}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
});
