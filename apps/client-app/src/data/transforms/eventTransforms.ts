import type { CaseEvent, Milestone } from "../models/event";

export function extractMilestones(events: CaseEvent[]): Milestone[] {
  return events
    .filter((e) => e.type === "milestone.reached")
    .map((e) => ({
      id: e.id,
      label: (e.payload as Record<string, string>).label || e.description,
      timestamp: e.timestamp,
      description: e.description,
    }))
    .sort(
      (a, b) =>
        new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(),
    );
}

export function getCustomerRelevantEvents(events: CaseEvent[]): CaseEvent[] {
  const excludedTypes = new Set(["internal.note"]);

  return events.filter((e) => {
    if (excludedTypes.has(e.type)) return false;

    return [
      "milestone.reached",
      "document.received",
      "document.requested",
      "communication.sent",
      "communication.received",
      "enquiry.raised",
      "enquiry.reply_received",
      "enquiry.chased",
      "searches.ordered",
      "search.result_received",
      "ai.analysis_completed",
      "ai.draft_produced",
      "case.created",
      "compliance.check_completed",
    ].includes(e.type);
  });
}

export function getEventIcon(type: string): string {
  const icons: Record<string, string> = {
    "case.created": "📋",
    "task.status_changed": "🔄",
    "document.requested": "📄",
    "document.received": "📥",
    "compliance.check_completed": "✅",
    "milestone.reached": "🏁",
    "searches.ordered": "🔍",
    "search.result_received": "🔍",
    "enquiry.raised": "❓",
    "enquiry.reply_received": "💬",
    "enquiry.chased": "⏰",
    "communication.sent": "📧",
    "communication.received": "📧",
    "internal.note": "📝",
    "ai.analysis_completed": "🤖",
    "ai.draft_produced": "🤖",
    "ai.draft_reviewed": "🤖",
  };
  return icons[type] || "📌";
}

export function getEventColor(type: string): string {
  const colors: Record<string, string> = {
    "case.created": "bg-blue-100 text-blue-700",
    "task.status_changed": "bg-gray-100 text-gray-700",
    "document.requested": "bg-amber-50 text-amber-700",
    "document.received": "bg-amber-100 text-amber-700",
    "compliance.check_completed": "bg-green-100 text-green-700",
    "milestone.reached": "bg-purple-100 text-purple-700",
    "searches.ordered": "bg-cyan-100 text-cyan-700",
    "search.result_received": "bg-cyan-100 text-cyan-700",
    "enquiry.raised": "bg-orange-100 text-orange-700",
    "enquiry.reply_received": "bg-orange-50 text-orange-700",
    "enquiry.chased": "bg-red-50 text-red-700",
    "communication.sent": "bg-blue-50 text-blue-700",
    "communication.received": "bg-blue-50 text-blue-700",
    "ai.analysis_completed": "bg-violet-100 text-violet-700",
    "ai.draft_produced": "bg-violet-100 text-violet-700",
    "ai.draft_reviewed": "bg-violet-50 text-violet-700",
  };
  return colors[type] || "bg-gray-100 text-gray-600";
}