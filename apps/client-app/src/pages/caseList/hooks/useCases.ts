import { useMemo } from "react";
import { loadTasks, loadAllCases } from "../../../data/repositories";
import { buildCaseSummary } from "../../../data/transforms";
import type { CaseSummary } from "../../../data/models";

export function useCases(): { cases: CaseSummary[]; loading: boolean } {
  const result = useMemo(() => {
    const allCases = loadAllCases();
    return allCases.map((c) => {
      const tasks = loadTasks(c.case.id);
      return buildCaseSummary(c, tasks);
    });
  }, []);

  return { cases: result, loading: false };
}
