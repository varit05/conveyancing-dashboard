import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook } from "@testing-library/react";
import { useCase } from "../useCase";
import * as repositories from "../../../../data/repositories";

vi.mock("../../../../data/repositories", () => ({
  loadEvents: vi.fn(),
  getCaseById: vi.fn(),
  loadTasks: vi.fn(),
}));

const mockCaseData: any = {
  case: { id: "test-case-1", reference: "REF1" },
  property: { address: { line_1: "123 Test St" } },
  parties: { buyer: { name: "Test Buyer" } },
};

const mockTasks: any[] = [
  { id: "task-1", status: "completed" },
  { id: "task-2", status: "in_progress" },
];

const mockEvents: any[] = [{ id: "event-1", type: "milestone.reached" }];

describe("useCase", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns case data for valid case ID", () => {
    vi.mocked(repositories.getCaseById).mockReturnValue(mockCaseData);
    vi.mocked(repositories.loadTasks).mockReturnValue(mockTasks);
    vi.mocked(repositories.loadEvents).mockReturnValue(mockEvents);

    const { result } = renderHook(() => useCase("test-case-1"));

    expect(result.current.caseData).toBeDefined();
    expect(result.current.caseData?.case.id).toBe("test-case-1");
    expect(result.current.tasks).toHaveLength(2);
    expect(result.current.events).toHaveLength(1);
  });

  it("returns undefined caseData and empty arrays for invalid case ID", () => {
    vi.mocked(repositories.getCaseById).mockReturnValue(undefined);

    const { result } = renderHook(() => useCase("nonexistent-id"));

    expect(result.current.caseData).toBeUndefined();
    expect(result.current.tasks).toEqual([]);
    expect(result.current.events).toEqual([]);
    expect(result.current.summary).toBeUndefined();
  });

  it("returns correct progress calculation", () => {
    vi.mocked(repositories.getCaseById).mockReturnValue(mockCaseData);
    vi.mocked(repositories.loadTasks).mockReturnValue(mockTasks);

    const { result } = renderHook(() => useCase("test-case-1"));

    expect(result.current.progress).toBeDefined();
    expect(result.current.progress.total).toBe(2);
    expect(result.current.progress.completed).toBe(1);
    expect(result.current.progress.percentage).toBe(50);
  });

  it("returns loading as false", () => {
    vi.mocked(repositories.getCaseById).mockReturnValue(mockCaseData);
    const { result } = renderHook(() => useCase("test-case-1"));
    expect(result.current.loading).toBe(false);
  });
});