import { useMemo } from "react";
import { loadEvents, getCaseById, loadTasks } from "../../../data/repositories";
import { calculateProgress, buildCaseSummary } from "../../../data/transforms";
import type {
  CaseData,
  Task,
  CaseEvent,
  CaseSummary,
} from "../../../data/models";

export interface UseCaseResult {
  caseData: CaseData | undefined;
  tasks: Task[];
  events: CaseEvent[];
  summary: CaseSummary | undefined;
  progress: {
    total: number;
    completed: number;
    inProgress: number;
    blocked: number;
    percentage: number;
  };
  loading: boolean;
}

export function useCase(caseId: string): UseCaseResult {
  return useMemo(() => {
    const caseData = getCaseById(caseId);
    if (!caseData) {
      return {
        caseData: undefined,
        tasks: [],
        events: [],
        summary: undefined,
        progress: {
          total: 0,
          completed: 0,
          inProgress: 0,
          blocked: 0,
          percentage: 0,
        },
        loading: false,
      };
    }

    const tasks = loadTasks(caseId);
    const events = loadEvents(caseId);
    const summary = buildCaseSummary(caseData, tasks);
    const progress = calculateProgress(tasks);

    return { caseData, tasks, events, summary, progress, loading: false };
  }, [caseId]);
}
