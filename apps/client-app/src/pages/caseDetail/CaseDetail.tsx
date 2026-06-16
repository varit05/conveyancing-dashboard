import { useState, useMemo, lazy, Suspense } from "react";
import { useParams, Link } from "react-router-dom";
import { useCase } from "./hooks/useCase";
import { useCaseTimeline } from "./hooks/useCaseTimeline";
import { Header } from "../../components/shared/layout/Header";
import { CaseHeader } from "./features/case/CaseHeader";
import { TabFallback } from "./tabs/TabFallback";

const TaskProgressSummary = lazy(() =>
  import("./features/task/TaskProgressSummary").then((m) => ({
    default: m.TaskProgressSummary,
  })),
);
const TaskDependencyGraph = lazy(() =>
  import("./features/task/TaskDependencyGraph").then((m) => ({
    default: m.TaskDependencyGraph,
  })),
);
const EventTimeline = lazy(() =>
  import("./features/timeline/EventTimeline").then((m) => ({
    default: m.EventTimeline,
  })),
);
const CostBreakdownChart = lazy(() =>
  import("./features/financial/CostBreakdownChart").then(
    (m) => ({
      default: m.CostBreakdownChart,
    }),
  ),
);
const Chatbot = lazy(() =>
  import("./features/chat/Chatbot").then((m) => ({
    default: m.Chatbot,
  })),
);

type TabId = "overview" | "tasks" | "timeline" | "financials" | "chat";

const tabs: { id: TabId; label: string; icon: string }[] = [
  { id: "overview", label: "Overview", icon: "📊" },
  { id: "tasks", label: "Tasks", icon: "✅" },
  { id: "timeline", label: "Timeline", icon: "📅" },
  { id: "financials", label: "Financials", icon: "💰" },
  { id: "chat", label: "Chat", icon: "💬" },
];

export function CaseDetail() {
  const { caseId } = useParams<{ caseId: string }>();
  const { caseData, tasks, events, progress } = useCase(caseId || "");
  const { customerEvents, milestones } = useCaseTimeline(caseId || "");
  const [activeTab, setActiveTab] = useState<TabId>("overview");

  const chatContext = useMemo(
    () => ({ caseData: caseData!, tasks, events }),
    [caseData, tasks, events],
  );

  if (!caseData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50/30">
        <Header />
        <main className="max-w-6xl mx-auto px-6 py-20 animate-fade-in">
          <div className="bg-white rounded-3xl border border-slate-200 p-20 text-center shadow-soft">
            <div className="text-6xl mb-6 opacity-40">🔍</div>
            <h2 className="text-2xl font-black text-slate-900 mb-3">
              Case not found
            </h2>
            <p className="text-slate-500 mb-8 max-w-sm mx-auto font-medium">
              The case you're looking for doesn't exist or you don't have
              permission to view it.
            </p>
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-2xl transition-all shadow-lg shadow-primary-500/20"
            >
              <span>←</span> Back to your cases
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50/30">
      <Header
        caseReference={caseData.case.reference}
        buyerName={caseData.parties.buyer.name}
      />
      <main className="max-w-6xl mx-auto px-6 py-12 animate-fade-in">
        {/* Back link */}
        <Link
          to="/"
          className="text-xs font-bold uppercase tracking-widest text-slate-400 hover:text-primary-600 mb-8 inline-flex items-center gap-2 transition-colors group"
        >
          <span className="bg-white p-2 rounded-xl shadow-sm group-hover:shadow-md transition-all group-hover:-translate-x-1 border border-slate-100">
            ←
          </span>
          <span>Back to all cases</span>
        </Link>

        {/* Case Header */}
        <CaseHeader caseData={caseData} progress={progress} />

        {/* Tab Navigation — underline style */}
        <div className="flex gap-2 mb-12 border-b border-slate-200 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2.5 px-6 py-5 text-sm font-black whitespace-nowrap cursor-pointer border-b-2 transition-all duration-300 uppercase tracking-widest ${
                activeTab === tab.id
                  ? "border-primary-500 text-primary-600 bg-primary-50/20"
                  : "border-transparent text-slate-400 hover:text-slate-600 hover:border-slate-300"
              }`}
            >
              <span className="text-base grayscale-[0.5] group-hover:grayscale-0">
                {tab.icon}
              </span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Tab Content — animated transitions */}
        <div key={activeTab} className="animate-fade-in stagger-children">
          {activeTab === "overview" && (
            <div className="space-y-12">
              <Suspense fallback={<TabFallback />}>
                <TaskProgressSummary tasks={tasks} />
              </Suspense>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                <Suspense fallback={<TabFallback />}>
                  <CostBreakdownChart financials={caseData.financials} />
                </Suspense>
                <div className="bg-white rounded-3xl border border-slate-200 p-10 shadow-soft relative overflow-hidden">
                  {/* Decorative background for the contact card */}
                  <div className="absolute top-0 right-0 w-32 h-32 bg-primary-50 rounded-full blur-3xl opacity-40 -mr-16 -mt-16" />

                  <h2 className="text-xl font-black text-slate-900 mb-8 flex items-center gap-3 relative">
                    <div className="w-1.5 h-6 bg-primary-500 rounded-full" />
                    Support Network
                  </h2>
                  <div className="space-y-5 relative">
                    <div className="flex items-center gap-5 p-5 bg-slate-50/50 rounded-2xl border border-slate-100/50 hover:border-primary-100 hover:bg-white transition-all shadow-sm hover:shadow-md">
                      <div className="w-14 h-14 bg-white rounded-2xl shadow-sm flex items-center justify-center text-2xl border border-slate-100">
                        👨‍💼
                      </div>
                      <div>
                        <div className="text-base font-black text-slate-900 leading-tight">
                          {caseData.parties.buyer_conveyancer.handler}
                        </div>
                        <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">
                          {caseData.parties.buyer_conveyancer.firm} &middot;
                          Your Advocate
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-5 p-5 bg-slate-50/50 rounded-2xl border border-slate-100/50 hover:border-primary-100 hover:bg-white transition-all shadow-sm hover:shadow-md">
                      <div className="w-14 h-14 bg-white rounded-2xl shadow-sm flex items-center justify-center text-2xl border border-slate-100">
                        👩‍⚖️
                      </div>
                      <div>
                        <div className="text-base font-black text-slate-900 leading-tight">
                          {caseData.parties.seller.solicitor.contact}
                        </div>
                        <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">
                          {caseData.parties.seller.solicitor.firm} &middot;
                          Seller's Legal Team
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-5 p-5 bg-slate-50/50 rounded-2xl border border-slate-100/50 hover:border-primary-100 hover:bg-white transition-all shadow-sm hover:shadow-md">
                      <div className="w-14 h-14 bg-white rounded-2xl shadow-sm flex items-center justify-center text-2xl border border-slate-100">
                        🏦
                      </div>
                      <div>
                        <div className="text-base font-black text-slate-900 leading-tight">
                          {caseData.parties.mortgage_lender.name}
                        </div>
                        <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">
                          Lender Support
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "tasks" && (
            <div className="space-y-6">
              <Suspense fallback={<TabFallback />}>
                <TaskProgressSummary tasks={tasks} />
              </Suspense>
              <Suspense fallback={<TabFallback />}>
                <TaskDependencyGraph tasks={tasks} />
              </Suspense>
            </div>
          )}

          {activeTab === "timeline" && (
            <Suspense fallback={<TabFallback />}>
              <EventTimeline events={customerEvents} milestones={milestones} />
            </Suspense>
          )}

          {activeTab === "financials" && (
            <Suspense fallback={<TabFallback />}>
              <CostBreakdownChart financials={caseData.financials} />
            </Suspense>
          )}

          {activeTab === "chat" && (
            <Suspense fallback={<TabFallback />}>
              <Chatbot context={chatContext} />
            </Suspense>
          )}
        </div>
      </main>
    </div>
  );
}
