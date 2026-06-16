import { describe, it, expect } from "vitest";
import {
  extractMilestones,
  getCustomerRelevantEvents,
  getEventIcon,
  getEventColor,
} from "../eventTransforms";
import type { CaseEvent, EventType } from "../../models/event";

function makeEvent(overrides: Partial<CaseEvent> = {}): CaseEvent {
  return {
    id: "evt-1",
    case_id: "case-1",
    type: "case.created",
    timestamp: "2026-01-01T00:00:00Z",
    actor: "system",
    payload: {},
    description: "Case created",
    ...overrides,
  };
}

describe("extractMilestones", () => {
  it("filters only milestone.reached events", () => {
    const events = [
      makeEvent({ id: "1", type: "case.created" }),
      makeEvent({ id: "2", type: "milestone.reached", payload: { label: "Offer Received" } }),
      makeEvent({ id: "3", type: "task.status_changed" }),
    ];
    const milestones = extractMilestones(events);
    expect(milestones).toHaveLength(1);
    expect(milestones[0].label).toBe("Offer Received");
  });

  it("extracts label from payload", () => {
    const events = [
      makeEvent({
        id: "1",
        type: "milestone.reached",
        payload: { label: "Exchange Complete" },
        description: "Exchange milestone",
      }),
    ];
    const milestones = extractMilestones(events);
    expect(milestones[0].label).toBe("Exchange Complete");
  });

  it("falls back to description when payload has no label", () => {
    const events = [
      makeEvent({
        id: "1",
        type: "milestone.reached",
        payload: {},
        description: "Some milestone",
      }),
    ];
    const milestones = extractMilestones(events);
    expect(milestones[0].label).toBe("Some milestone");
  });

  it("sorts milestones by timestamp", () => {
    const events = [
      makeEvent({ id: "1", type: "milestone.reached", timestamp: "2026-03-01T00:00:00Z", payload: { label: "Later" } }),
      makeEvent({ id: "2", type: "milestone.reached", timestamp: "2026-01-01T00:00:00Z", payload: { label: "Earlier" } }),
    ];
    const milestones = extractMilestones(events);
    expect(milestones[0].label).toBe("Earlier");
    expect(milestones[1].label).toBe("Later");
  });
});

describe("getCustomerRelevantEvents", () => {
  it("excludes internal.note events", () => {
    const events = [
      makeEvent({ id: "1", type: "internal.note" }),
      makeEvent({ id: "2", type: "case.created" }),
    ];
    const result = getCustomerRelevantEvents(events);
    expect(result).toHaveLength(1);
    expect(result[0].type).toBe("case.created");
  });

  it("includes customer-visible event types", () => {
    const customerTypes: EventType[] = [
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
    ];
    const events = customerTypes.map((type) => makeEvent({ id: type, type }));
    const result = getCustomerRelevantEvents(events);
    expect(result).toHaveLength(customerTypes.length);
  });

  it("excludes task.status_changed events", () => {
    const events = [
      makeEvent({ id: "1", type: "task.status_changed" }),
    ];
    const result = getCustomerRelevantEvents(events);
    expect(result).toHaveLength(0);
  });
});

describe("getEventIcon", () => {
  it("returns correct emoji for known event types", () => {
    expect(getEventIcon("case.created")).toBe("📋");
    expect(getEventIcon("document.requested")).toBe("📄");
    expect(getEventIcon("document.received")).toBe("📥");
    expect(getEventIcon("compliance.check_completed")).toBe("✅");
    expect(getEventIcon("milestone.reached")).toBe("🏁");
    expect(getEventIcon("searches.ordered")).toBe("🔍");
    expect(getEventIcon("enquiry.raised")).toBe("❓");
    expect(getEventIcon("enquiry.reply_received")).toBe("💬");
    expect(getEventIcon("enquiry.chased")).toBe("⏰");
    expect(getEventIcon("communication.sent")).toBe("📧");
    expect(getEventIcon("ai.analysis_completed")).toBe("🤖");
  });

  it("returns default icon for unknown event type", () => {
    expect(getEventIcon("unknown.type")).toBe("📌");
  });
});

describe("getEventColor", () => {
  it("returns CSS classes for known event types", () => {
    const color = getEventIcon("case.created");
    expect(color).toBeDefined();
  });

  it("returns default color for unknown event type", () => {
    const color = getEventColor("unknown.type");
    expect(color).toBe("bg-gray-100 text-gray-600");
  });

  it("returns specific colors for specific types", () => {
    expect(getEventColor("case.created")).toBe("bg-blue-100 text-blue-700");
    expect(getEventColor("milestone.reached")).toBe("bg-purple-100 text-purple-700");
    expect(getEventColor("compliance.check_completed")).toBe("bg-green-100 text-green-700");
  });
});