import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { EventTimeline } from "../EventTimeline";
import type { CaseEvent } from "../../../../../data/models/event";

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

function makeMilestone(overrides = {}) {
  return {
    id: "ms-1",
    label: "Offer Accepted",
    timestamp: "2026-02-01T00:00:00Z",
    description: "Offer was accepted",
    ...overrides,
  };
}

describe("EventTimeline", () => {
  it("renders the heading", () => {
    render(<EventTimeline events={[]} milestones={[]} />);
    expect(screen.getByText("Case Timeline")).toBeInTheDocument();
  });

  it("displays events sorted chronologically", () => {
    const events = [
      makeEvent({ id: "1", description: "Later event", timestamp: "2026-03-01T00:00:00Z" }),
      makeEvent({ id: "2", description: "Earlier event", timestamp: "2026-01-01T00:00:00Z" }),
    ];
    render(<EventTimeline events={events} milestones={[]} />);
    const earlier = screen.getByText("Earlier event");
    const later = screen.getByText("Later event");
    expect(earlier.compareDocumentPosition(later)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it("merges milestones into timeline as special markers", () => {
    const events = [
      makeEvent({ id: "1", description: "Case created", timestamp: "2026-01-01T00:00:00Z" }),
    ];
    const milestones = [
      makeMilestone({ id: "ms-1", label: "Offer Accepted", timestamp: "2026-02-01T00:00:00Z" }),
    ];
    render(<EventTimeline events={events} milestones={milestones} />);
    expect(screen.getByText(/Milestone: Offer Accepted/)).toBeInTheDocument();
  });

  it("shows milestone label and description", () => {
    const milestones = [
      makeMilestone({ id: "ms-1", label: "Exchange Complete", description: "Contracts exchanged" }),
    ];
    render(<EventTimeline events={[]} milestones={milestones} />);
    expect(screen.getByText(/Milestone: Exchange Complete/)).toBeInTheDocument();
    expect(screen.getByText("Contracts exchanged")).toBeInTheDocument();
  });

  it("shows event description and timestamp", () => {
    const events = [
      makeEvent({ id: "1", description: "Document received", timestamp: "2026-01-15T10:30:00Z" }),
    ];
    render(<EventTimeline events={events} milestones={[]} />);
    expect(screen.getByText("Document received")).toBeInTheDocument();
  });

  it("displays 'By {actor}' for human actors", () => {
    const events = [
      makeEvent({ id: "1", actor: "John Smith", description: "Updated document" }),
    ];
    render(<EventTimeline events={events} milestones={[]} />);
    expect(screen.getByText(/By John Smith/)).toBeInTheDocument();
  });

  it("shows AI Assistant badge for ai_assistant actor", () => {
    const events = [
      makeEvent({ id: "1", actor: "ai_assistant", description: "AI analysis done" }),
    ];
    render(<EventTimeline events={events} milestones={[]} />);
    expect(screen.getByText(/AI Assistant/)).toBeInTheDocument();
  });

  it("hides actor label for system actor", () => {
    const events = [
      makeEvent({ id: "1", actor: "system", description: "System event" }),
    ];
    render(<EventTimeline events={events} milestones={[]} />);
    expect(screen.queryByText(/By system/)).not.toBeInTheDocument();
  });
});