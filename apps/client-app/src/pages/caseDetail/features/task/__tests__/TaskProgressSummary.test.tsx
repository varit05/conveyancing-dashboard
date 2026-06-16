import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { TaskProgressSummary } from "../TaskProgressSummary";
import type { Task } from "../../../../../data/models/task";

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

describe("TaskProgressSummary", () => {
  it("renders the heading", () => {
    render(<TaskProgressSummary tasks={[]} />);
    expect(screen.getByRole("heading", { name: /Task Progress by Category/i })).toBeInTheDocument();
  });

  it("groups tasks by category with correct labels", () => {
    const tasks = [
      makeTask({ id: "1", category: "compliance", status: "completed", title: "ID Check" }),
      makeTask({ id: "2", category: "compliance", status: "in_progress", title: "Background Check" }),
      makeTask({ id: "3", category: "finance", status: "completed", title: "Mortgage" }),
    ];
    render(<TaskProgressSummary tasks={tasks} />);
    expect(screen.getByText("Compliance & ID")).toBeInTheDocument();
    expect(screen.getByText("Finance & Mortgage")).toBeInTheDocument();
  });

  it("shows completed/total counts per category", () => {
    const tasks = [
      makeTask({ id: "1", category: "compliance", status: "completed" }),
      makeTask({ id: "2", category: "compliance", status: "in_progress" }),
    ];
    render(<TaskProgressSummary tasks={tasks} />);
    
    const complianceSection = screen.getByText("Compliance & ID").closest("div");
    expect(complianceSection).toBeDefined();
    if (complianceSection) {
      const counts = within(complianceSection).getByText(/1\s*\/\s*2/);
      expect(counts).toBeInTheDocument();
    }
  });

  it("shows percentage per category", () => {
    const tasks = [
      makeTask({ id: "1", category: "compliance", status: "completed" }),
      makeTask({ id: "2", category: "compliance", status: "completed" }),
      makeTask({ id: "3", category: "compliance", status: "not_started" }),
    ];
    render(<TaskProgressSummary tasks={tasks} />);
    expect(screen.getByText("67%")).toBeInTheDocument();
  });

  it("renders empty state with no tasks", () => {
    render(<TaskProgressSummary tasks={[]} />);
    expect(screen.getByRole("heading", { name: /Task Progress by Category/i })).toBeInTheDocument();
    // No category labels should be present
    expect(screen.queryByText("Compliance & ID")).not.toBeInTheDocument();
  });
});