import { useMemo } from "react";
import { loadEvents } from "../../../data/repositories";
import {
  getCustomerRelevantEvents,
  extractMilestones,
} from "../../../data/transforms";
import type { CaseEvent, Milestone } from "../../../data/models";

export interface UseCaseTimelineResult {
  allEvents: CaseEvent[];
  customerEvents: CaseEvent[];
  milestones: Milestone[];
}

export function useCaseTimeline(caseId: string): UseCaseTimelineResult {
  return useMemo(() => {
    const allEvents = loadEvents(caseId);
    const customerEvents = getCustomerRelevantEvents(allEvents);
    const milestones = extractMilestones(allEvents);

    return { allEvents, customerEvents, milestones };
  }, [caseId]);
}
