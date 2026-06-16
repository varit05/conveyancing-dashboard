import type { CaseEvent } from "../models/event";
import eventsJson from "../../data-files/events.json";

export function loadEvents(caseId: string): CaseEvent[] {
  const events = eventsJson.events as CaseEvent[];
  return events
    .filter((e) => e.case_id === caseId)
    .sort(
      (a, b) =>
        new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(),
    );
}