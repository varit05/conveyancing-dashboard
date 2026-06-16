import { BrowserRouter, Routes, Route } from "react-router-dom";
import { lazy, Suspense } from "react";

const CaseList = lazy(() =>
  import("../pages/caseList/CaseList").then((m) => ({ default: m.CaseList })),
);
const CaseDetail = lazy(() =>
  import("../pages/caseDetail/CaseDetail").then((m) => ({
    default: m.CaseDetail,
  })),
);

function Router() {
  return (
    <BrowserRouter>
      <Suspense
        fallback={
          <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50/30 flex items-center justify-center">
            <div className="text-slate-400 animate-pulse text-lg font-semibold">
              Loading...
            </div>
          </div>
        }
      >
        <Routes>
          <Route path="/" element={<CaseList />} />
          <Route path="/case/:caseId" element={<CaseDetail />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default Router;
