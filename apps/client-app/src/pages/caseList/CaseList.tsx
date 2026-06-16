import { useCases } from "./hooks/useCases";
import { Header } from "../../components/shared/layout/Header";
import { CardSkeleton } from "./components/CardSkeleton";
import { CaseCard } from "./components/CaseCard";

export function CaseList() {
  const { cases, loading } = useCases();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50/30">
      <Header />
      <main className="max-w-4xl mx-auto px-6 py-16 animate-fade-in">
        <div className="mb-12 text-center md:text-left">
          <h1 className="text-4xl font-black text-slate-900 mb-3 tracking-tight">
            Your Cases
          </h1>
          <p className="text-lg text-slate-500 font-medium">
            Manage and track the progress of your property transactions
          </p>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : cases.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-20 text-center animate-slide-up shadow-soft">
            <div className="text-6xl mb-6 opacity-40">🏠</div>
            <h2 className="text-2xl font-black text-slate-900 mb-3">
              No cases yet
            </h2>
            <p className="text-slate-500 max-w-sm mx-auto font-medium">
              Your conveyancing cases will appear here once they've been
              registered by your handler.
            </p>
          </div>
        ) : (
          <div className="space-y-6 stagger-children">
            {cases.map((c) => (
              <CaseCard key={c.id} caseSummary={c} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
