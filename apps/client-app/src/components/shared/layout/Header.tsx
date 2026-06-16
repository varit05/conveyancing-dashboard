import { Link } from "react-router-dom";

interface HeaderProps {
  caseReference?: string;
  buyerName?: string;
}

export function Header({ caseReference, buyerName }: Readonly<HeaderProps>) {
  return (
    <header className="glass-strong border-b border-gray-200/80 px-6 py-3 sticky top-0 z-50">
      <div className="flex items-center justify-between max-w-6xl mx-auto">
        <Link to="/" className="flex items-center gap-3 no-underline group">
          <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-sm shadow-blue-500/20 group-hover:shadow-md group-hover:shadow-blue-500/30 transition-shadow">
            <span className="text-white font-bold text-sm">A</span>
          </div>
          <span className="font-semibold text-gray-900 text-lg tracking-tight">
            Dashboard
          </span>
        </Link>

        <div className="flex items-center gap-4">
          {caseReference && (
            <span className="text-sm text-gray-400 font-medium">
              <span className="text-gray-300">Case:</span> {caseReference}
            </span>
          )}
          {buyerName && (
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 rounded-full flex items-center justify-center">
                <span className="text-blue-600 text-xs font-semibold">
                  {buyerName
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </span>
              </div>
              <div className="hidden sm:block">
                <span className="text-sm font-medium text-gray-700">
                  {buyerName}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
