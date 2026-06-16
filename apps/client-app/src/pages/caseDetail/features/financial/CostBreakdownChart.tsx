import { memo } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis } from "recharts";
import type { Financials } from "../../../../data/models";
import { formatCurrency } from "../../../../utils/format";

interface CostBreakdownChartProps {
  financials: Financials;
}

const COLORS = ["#0e8fe7", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4"];

export const CostBreakdownChart = memo(function CostBreakdownChart({ financials }: CostBreakdownChartProps) {
  const pieData = [
    { name: "Mortgage", value: financials.mortgage_amount },
    { name: "Deposit", value: financials.deposit },
    { name: "Stamp Duty", value: financials.stamp_duty },
    { name: "Legal Fees", value: financials.legal_fees_estimate },
    { name: "Search Fees", value: financials.search_fees_estimate },
    { name: "Land Registry", value: financials.land_registry_fee },
  ];

  const barData = [
    { name: "Mortgage", value: financials.mortgage_amount },
    { name: "Deposit", value: financials.deposit },
    { name: "Stamp Duty", value: financials.stamp_duty },
    { name: "Legal Fees", value: financials.legal_fees_estimate },
    { name: "Search Fees", value: financials.search_fees_estimate },
    { name: "Land Registry", value: financials.land_registry_fee },
  ];

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-10 shadow-soft relative overflow-hidden">
      {/* Decorative background element */}
      <div className="absolute top-0 left-0 w-32 h-32 bg-emerald-50 rounded-full blur-3xl opacity-40 -ml-16 -mt-16" />

      <h2 className="text-xl font-black text-slate-900 mb-8 flex items-center gap-3 relative">
        <div className="w-1.5 h-6 bg-emerald-500 rounded-full" />
        Financial Breakdown
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 relative">
        {/* Pie Chart */}
        <div>
          <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6">Allocation</div>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={95}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {pieData.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  formatter={(value) => formatCurrency(Number(value))}
                />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  formatter={(value) => (
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">{value}</span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bar Chart */}
        <div>
          <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6">Relative Scale</div>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} layout="vertical" margin={{ left: -10 }}>
                <XAxis
                  type="number"
                  hide
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={80}
                  tick={{ fontSize: 9, fontWeight: 700, fill: '#94a3b8' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'transparent' }}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  formatter={(value) => formatCurrency(Number(value))}
                />
                <Bar dataKey="value" radius={[0, 8, 8, 0]} barSize={20}>
                  {barData.map((_, index) => (
                    <Cell
                      key={`bar-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-10">
        <div className="bg-primary-50/50 rounded-2xl p-5 border border-primary-100/50 group hover:bg-primary-50 transition-colors">
          <div className="text-[10px] font-bold text-primary-400 uppercase tracking-widest mb-1">Purchase Price</div>
          <div className="text-lg font-black text-primary-600">
            {formatCurrency(financials.purchase_price)}
          </div>
        </div>
        <div className="bg-emerald-50/50 rounded-2xl p-5 border border-emerald-100/50 group hover:bg-emerald-50 transition-colors">
          <div className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest mb-1">Your Deposit</div>
          <div className="text-lg font-black text-emerald-600">
            {formatCurrency(financials.deposit)}
          </div>
        </div>
        <div className="bg-amber-50/50 rounded-2xl p-5 border border-amber-100/50 group hover:bg-amber-50 transition-colors">
          <div className="text-[10px] font-bold text-amber-400 uppercase tracking-widest mb-1">Stamp Duty</div>
          <div className="text-lg font-black text-amber-600">
            {formatCurrency(financials.stamp_duty)}
          </div>
        </div>
        <div className="bg-slate-900 rounded-2xl p-5 border border-slate-800 shadow-lg shadow-slate-900/10">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total Estimated</div>
          <div className="text-lg font-black text-white">
            {formatCurrency(financials.total_estimated_cost)}
          </div>
        </div>
      </div>
    </div>
  );
});
