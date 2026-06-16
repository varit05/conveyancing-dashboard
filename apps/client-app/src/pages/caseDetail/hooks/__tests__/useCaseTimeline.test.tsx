import { describe, it, expect } from "vitest";
import { renderHook } from "@testing-library/react";
import { useCaseTimeline } from "../useCaseTimeline";

describe("useCaseTimeline", () => {
  it("returns allEvents, customerEvents, and milestones", () => {
    const { result } = renderHook(() => useCaseTimeline("CASE-2024-0847"));
    expect(Array.isArray(result.current.allEvents)).toBe(true);
    expect(Array.isArray(result.current.customerEvents)).toBe(true);
    expect(Array.isArray(result.current.milestones)).toBe(true);
  });

  it("filters out internal notes from customer events", () => {
    const { result } = renderHook(() => useCaseTimeline("CASE-2024-0847"));
    const internalNotes = result.current.allEvents.filter(
      (e) => e.type === "internal.note",
    );
    const customerInternalNotes = result.current.customerEvents.filter(
      (e) => e.type === "internal.note",
    );
    if (internalNotes.length > 0) {
      expect(customerInternalNotes.length).toBe(0);
    }
  });

  it("extracts milestones sorted by timestamp", () => {
    const { result } = renderHook(() => useCaseTimeline("CASE-2024-0847"));
    const milestones = result.current.milestones;
    for (let i = 1; i < milestones.length; i++) {
      const prev = new Date(milestones[i - 1].timestamp).getTime();
      const curr = new Date(milestones[i].timestamp).getTime();
      expect(prev).toBeLessThanOrEqual(curr);
    }
  });
});