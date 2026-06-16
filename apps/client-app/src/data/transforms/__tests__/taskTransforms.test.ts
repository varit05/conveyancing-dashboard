import { describe, it, expect } from "vitest";
import {
  getTasksByCategory,
  calculateProgress,
  getCategoryLabel,
  getCategoryOrder,
} from "../taskTransforms";
import type { Task } from "../../models/task";

function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: "task-1",
    case_id: "case-1",
    title: "Test Task",
    description: "A test task",
    category: "compliance",
    status: "not_started",
    assigned_to: "handler",
    created_at: "2026-01-01T00:00:00Z",
    started_at: null,
    completed_at: null,
    dependencies: [],
    notes: "",
    ...overrides,
  };
}

describe("calculateProgress", () => {
  it("returns all zeros for empty tasks", () => {
    const result = calculateProgress([]);
    expect(result).toEqual({
      total: 0,
      completed: 0,
      inProgress: 0,
      blocked: 0,
      percentage: 0,
    });
  });

  it("calculates correct counts for mixed statuses", () => {
    const tasks = [
      makeTask({ id: "1", status: "completed" }),
      makeTask({ id: "2", status: "completed" }),
      makeTask({ id: "3", status: "in_progress" }),
      makeTask({ id: "4", status: "blocked" }),
      makeTask({ id: "5", status: "not_started" }),
    ];
    const result = calculateProgress(tasks);
    expect(result.total).toBe(5);
    expect(result.completed).toBe(2);
    expect(result.inProgress).toBe(1);
    expect(result.blocked).toBe(1);
    expect(result.percentage).toBe(40);
  });

  it("returns 100% when all tasks are completed", () => {
    const tasks = [
      makeTask({ id: "1", status: "completed" }),
      makeTask({ id: "2", status: "completed" }),
    ];
    const result = calculateProgress(tasks);
    expect(result.percentage).toBe(100);
  });

  it("counts in_review as in_progress", () => {
    const tasks = [
      makeTask({ id: "1", status: "in_review" }),
      makeTask({ id: "2", status: "in_progress" }),
    ];
    const result = calculateProgress(tasks);
    expect(result.inProgress).toBe(2);
  });
});

describe("getTasksByCategory", () => {
  it("groups tasks by category", () => {
    const tasks = [
      makeTask({ id: "1", category: "compliance" }),
      makeTask({ id: "2", category: "finance" }),
      makeTask({ id: "3", category: "compliance" }),
    ];
    const grouped = getTasksByCategory(tasks);
    expect(grouped.get("compliance")).toHaveLength(2);
    expect(grouped.get("finance")).toHaveLength(1);
  });

  it("returns empty map for empty tasks", () => {
    const grouped = getTasksByCategory([]);
    expect(grouped.size).toBe(0);
  });
});

describe("getCategoryLabel", () => {
  it("returns correct label for each category", () => {
    expect(getCategoryLabel("compliance")).toBe("Compliance & ID");
    expect(getCategoryLabel("finance")).toBe("Finance & Mortgage");
    expect(getCategoryLabel("searches")).toBe("Property Searches");
    expect(getCategoryLabel("legal_review")).toBe("Legal Review");
    expect(getCategoryLabel("enquiries")).toBe("Enquiries");
    expect(getCategoryLabel("exchange_prep")).toBe("Exchange Preparation");
    expect(getCategoryLabel("exchange")).toBe("Exchange");
    expect(getCategoryLabel("completion")).toBe("Completion");
    expect(getCategoryLabel("post_completion")).toBe("Post Completion");
  });
});

describe("getCategoryOrder", () => {
  it("returns correct numeric order for each category", () => {
    expect(getCategoryOrder("compliance")).toBe(0);
    expect(getCategoryOrder("finance")).toBe(1);
    expect(getCategoryOrder("searches")).toBe(2);
    expect(getCategoryOrder("legal_review")).toBe(3);
    expect(getCategoryOrder("enquiries")).toBe(4);
    expect(getCategoryOrder("exchange_prep")).toBe(5);
    expect(getCategoryOrder("exchange")).toBe(6);
    expect(getCategoryOrder("completion")).toBe(7);
    expect(getCategoryOrder("post_completion")).toBe(8);
  });

  it("returns 99 for unknown category", () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    expect(getCategoryOrder("unknown" as any)).toBe(99);
  });
});
